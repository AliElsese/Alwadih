import { BadRequestException, ForbiddenException, Injectable, NotFoundException, Optional, UnauthorizedException } from '@nestjs/common';
import { SignupDto } from '../dtos/signup.dto.js';
import { InjectModel } from '@nestjs/mongoose';
import { User } from '../schemas/user.schema.js';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { randomBytes, randomInt } from 'crypto';
import { LoginDto } from '../dtos/login.dto.js';
import { JwtService } from '@nestjs/jwt';
import { MailService } from '../../mail/mail.service.js';
import { VerifyOtpDto } from '../dtos/verify-otp.dto.js';
import { ResendOtpDto } from '../dtos/resend-otp.dto.js';
import { ForgotPasswordDto } from '../dtos/forgot-password.dto.js';
import { VerifyResetOtpDto } from '../dtos/verify-reset-otp.dto.js';
import { ResetPasswordDto } from '../dtos/reset-password.dto.js';
import { GoogleAuthDto } from '../dtos/google-auth.dto.js';
import { OAuth2Client } from 'google-auth-library';
import { ConfigService } from '@nestjs/config';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import { getMessages } from '../../common/i18n/messages.js';
import { UserRole } from '../enums/auth.enum.js';
import { AppCacheService } from '../../common/cache/app-cache.service.js';
import { RemindersService } from '../../reminders/services/reminders.service.js';
import {
    OTP_EXPIRY_MS,
    OTP_RESEND_COOLDOWN_MS,
    assertNotOtpBlocked,
    assertOtpResendAllowed,
    recordFailedOtpAttempt,
    resetOtpAttempts,
} from '../utils/otp-security.util.js';

@Injectable()
export class AuthService {
    constructor(
        @InjectModel(User.name) private UserModel: Model<User>,
        private jwtService: JwtService,
        private mailService: MailService,
        private configService: ConfigService,
        @Optional() private readonly cache?: AppCacheService,
        @Optional() private readonly remindersService?: RemindersService,
    ) { }

    private generateOtp(): string {
        return randomInt(1000, 10000).toString();
    }

    // --- REGISTRATION & ACCOUNT VERIFICATION ---
    async signup(signupData: SignupDto, lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN) {
        const msg = getMessages(lang);
        const name = signupData.name.trim();
        const email = signupData.email.trim().toLowerCase();
        const { password } = signupData;

        const existingUser = await this.UserModel.findOne({ email });
        if (existingUser && existingUser.isVerified) {
            throw new BadRequestException(msg.accountAlreadyExists);
        }

        if (existingUser) {
            assertOtpResendAllowed(existingUser, lang);
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // Generate fresh 4-digit OTP code & 5 minutes expiry (invalidates any prior OTP)
        const otp = this.generateOtp();
        const otpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MS);
        const now = new Date();

        if (existingUser) {
            // Account exists but is unverified: update details and issue a fresh OTP
            existingUser.name = name;
            existingUser.password = hashedPassword;
            existingUser.otp = otp;
            existingUser.otpExpiresAt = otpExpiresAt;
            existingUser.otpLastSentAt = now;
            await existingUser.save();
        } else {
            // New pending/unverified user registration
            await this.UserModel.create({
                name,
                email,
                password: hashedPassword,
                role: UserRole.USER,
                otp,
                otpExpiresAt,
                otpLastSentAt: now,
                isVerified: false,
            });
        }

        await this.mailService.sendOtpEmail(email, otp, lang);

        return {
            message: msg.accountRegisteredSuccess,
            requiresVerification: true,
            email,
            otpExpiresInSeconds: OTP_EXPIRY_MS / 1000,
            resendCooldownSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
        };
    }

    async verifyOtp(verifyOtpData: VerifyOtpDto, lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN) {
        const msg = getMessages(lang);
        const email = verifyOtpData.email.trim().toLowerCase();
        const { otp } = verifyOtpData;

        const user = await this.UserModel.findOne({ email });
        if (!user) {
            throw new NotFoundException(msg.accountNotFound);
        }

        if (user.isVerified) {
            return {
                message: msg.accountAlreadyVerified
            };
        }

        assertNotOtpBlocked(user, lang);

        if (user.otp && user.otpExpiresAt && user.otpExpiresAt < new Date()) {
            throw new BadRequestException(msg.otpExpired);
        }

        if (!user.otp || user.otp !== otp) {
            await recordFailedOtpAttempt(user, lang);
        }

        user.isVerified = true;
        user.otp = undefined;
        user.otpExpiresAt = undefined;
        resetOtpAttempts(user);
        await user.save();

        return {
            message: msg.accountVerifiedSuccess
        };
    }

    async resendOtp(resendOtpData: ResendOtpDto, lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN) {
        const msg = getMessages(lang);
        const email = resendOtpData.email.trim().toLowerCase();

        const user = await this.UserModel.findOne({ email });

        // Neutral response for unknown or already-verified accounts:
        // prevents account enumeration and never downgrades/modifies verified accounts.
        if (!user || user.isVerified) {
            return {
                message: msg.otpResentNeutral,
                otpExpiresInSeconds: OTP_EXPIRY_MS / 1000,
                resendCooldownSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
            };
        }

        assertOtpResendAllowed(user, lang);

        // Generate fresh 4-digit OTP code & 5 minutes expiry (invalidates prior OTP)
        const otp = this.generateOtp();
        user.otp = otp;
        user.otpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MS);
        user.otpLastSentAt = new Date();
        await user.save();

        await this.mailService.sendOtpEmail(email, otp, lang);

        return {
            message: msg.otpResentNeutral,
            otpExpiresInSeconds: OTP_EXPIRY_MS / 1000,
            resendCooldownSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
        };
    }

    // --- GOOGLE AUTHENTICATION (REGISTER / LOGIN) ---
    private async verifyGoogleToken(token: string, lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN): Promise<{
        email: string;
        name: string;
        googleId: string;
        avatar?: string;
    }> {
        const msg = getMessages(lang);
        const clientId = this.configService.get<string>('google.clientId') || process.env.GOOGLE_CLIENT_ID;
        const client = new OAuth2Client(clientId || undefined);

        // 1. Verify as Google ID token using google-auth-library
        try {
            const ticket = await client.verifyIdToken({
                idToken: token,
                audience: clientId ? clientId : undefined,
            });
            const payload = ticket.getPayload();
            if (payload && payload.email) {
                return {
                    email: payload.email,
                    name: payload.name || payload.email.split('@')[0],
                    googleId: payload.sub,
                    avatar: payload.picture,
                };
            }
        } catch {
            // Not an ID token or audience mismatch; try userinfo / tokeninfo below
        }

        // 2. Verify as OAuth2 Access Token via Google userinfo endpoint
        try {
            const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = (await res.json()) as { sub: string; email: string; name?: string; picture?: string };
                if (data && data.email) {
                    return {
                        email: data.email,
                        name: data.name || data.email.split('@')[0],
                        googleId: data.sub,
                        avatar: data.picture,
                    };
                }
            }
        } catch {
            // Access token verification failed
        }

        // 3. Fallback: Google tokeninfo endpoint
        try {
            const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(token)}`);
            if (res.ok) {
                const data = (await res.json()) as { sub: string; email: string; name?: string; picture?: string };
                if (data && data.email) {
                    return {
                        email: data.email,
                        name: data.name || data.email.split('@')[0],
                        googleId: data.sub,
                        avatar: data.picture,
                    };
                }
            }
        } catch {
            // tokeninfo endpoint failed
        }

        throw new UnauthorizedException(msg.googleAuthFailed);
    }

    async googleAuth(googleAuthData: GoogleAuthDto, lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN) {
        const msg = getMessages(lang);
        const token = googleAuthData.token || googleAuthData.idToken || googleAuthData.credential;
        if (!token) {
            throw new BadRequestException(msg.googleTokenRequired);
        }

        const { email, name, googleId, avatar } = await this.verifyGoogleToken(token, lang);

        let user = await this.UserModel.findOne({ email });

        if (!user) {
            // Register new user via Google
            user = await this.UserModel.create({
                name,
                email,
                googleId,
                avatar,
                isVerified: true, // Google accounts are pre-verified
            });
        } else {
            if (user.isActive === false) {
                throw new ForbiddenException(msg.accountDeactivated);
            }
            // Login existing user & link Google account details if missing
            let modified = false;
            if (!user.googleId) {
                user.googleId = googleId;
                modified = true;
            }
            if (avatar && !user.avatar) {
                user.avatar = avatar;
                modified = true;
            }
            if (!user.isVerified) {
                user.isVerified = true;
                modified = true;
            }
            if (modified) {
                await user.save();
            }
        }

        const jwt = await this.generateUserToken(user._id, user.role, (user as any).tokenVersion ?? 0);

        return {
            message: msg.googleAuthSuccess,
            token: jwt.accessToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                isVerified: user.isVerified,
            }
        };
    }

    // --- FORGOT PASSWORD FLOW ---

    // Step 1: Send OTP for password reset
    async forgotPassword(forgotPasswordData: ForgotPasswordDto, lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN) {
        const msg = getMessages(lang);
        const email = forgotPasswordData.email.trim().toLowerCase();

        const user = await this.UserModel.findOne({ email });
        if (!user || user.isActive === false) {
            return {
                message: msg.forgotPasswordNeutral,
                otpExpiresInSeconds: OTP_EXPIRY_MS / 1000,
                resendCooldownSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
            };
        }

        assertOtpResendAllowed(user, lang);

        // Generate fresh 4-digit OTP code & 5 minutes expiry
        const resetOtp = this.generateOtp();
        user.resetOtp = resetOtp;
        user.resetOtpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MS);
        user.otpLastSentAt = new Date();

        // Clear any previous reset session
        user.resetToken = undefined;
        user.resetTokenExpiresAt = undefined;
        await user.save();

        await this.mailService.sendPasswordResetOtpEmail(email, resetOtp, lang);

        return {
            message: msg.forgotPasswordNeutral,
            otpExpiresInSeconds: OTP_EXPIRY_MS / 1000,
            resendCooldownSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
        };
    }

    // Resend Reset Password OTP
    async resendResetOtp(resendResetOtpData: ResendOtpDto, lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN) {
        const msg = getMessages(lang);
        const email = resendResetOtpData.email.trim().toLowerCase();

        const user = await this.UserModel.findOne({ email });
        if (!user || user.isActive === false) {
            return {
                message: msg.forgotPasswordNeutral,
                otpExpiresInSeconds: OTP_EXPIRY_MS / 1000,
                resendCooldownSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
            };
        }

        assertOtpResendAllowed(user, lang);

        // Generate a fresh 4-digit OTP code & 5 minutes expiry
        const resetOtp = this.generateOtp();
        user.resetOtp = resetOtp;
        user.resetOtpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MS);
        user.otpLastSentAt = new Date();

        // Clear any previous reset session
        user.resetToken = undefined;
        user.resetTokenExpiresAt = undefined;
        await user.save();

        await this.mailService.sendPasswordResetOtpEmail(email, resetOtp, lang);

        return {
            message: msg.forgotPasswordNeutral,
            otpExpiresInSeconds: OTP_EXPIRY_MS / 1000,
            resendCooldownSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
        };
    }

    // Step 2: Verify reset OTP and generate a temporary reset token
    async verifyResetOtp(verifyResetOtpData: VerifyResetOtpDto, lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN) {
        const msg = getMessages(lang);
        const email = verifyResetOtpData.email.trim().toLowerCase();
        const { otp } = verifyResetOtpData;

        const user = await this.UserModel.findOne({ email });
        if (!user) {
            throw new NotFoundException(msg.emailNotFound);
        }
        if (user.isActive === false) {
            throw new ForbiddenException(msg.accountDeactivated);
        }

        assertNotOtpBlocked(user, lang);

        if (!user.resetOtp || user.resetOtp !== otp) {
            await recordFailedOtpAttempt(user, lang);
        }

        if (user.resetOtpExpiresAt && user.resetOtpExpiresAt < new Date()) {
            throw new BadRequestException(msg.otpExpired);
        }

        // Generate a 5-minute reset session token
        const resetToken = randomBytes(32).toString('hex');
        user.resetToken = resetToken;
        user.resetTokenExpiresAt = new Date(Date.now() + OTP_EXPIRY_MS);

        // Clear OTP once verified
        user.resetOtp = undefined;
        user.resetOtpExpiresAt = undefined;
        resetOtpAttempts(user);
        await user.save();

        return {
            message: msg.resetOtpVerified,
            resetToken
        };
    }

    // Step 3: Change password
    async resetPassword(resetPasswordData: ResetPasswordDto, lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN) {
        const msg = getMessages(lang);
        const email = resetPasswordData.email.trim().toLowerCase();
        const { newPassword, resetToken } = resetPasswordData;

        const user = await this.UserModel.findOne({ email });
        if (!user) {
            throw new NotFoundException(msg.emailNotFound);
        }
        if (user.isActive === false) {
            throw new ForbiddenException(msg.accountDeactivated);
        }

        // Validate that user went through step 2 (OTP verification)
        if (!user.resetToken || !user.resetTokenExpiresAt || user.resetTokenExpiresAt < new Date()) {
            throw new BadRequestException(msg.resetSessionExpired);
        }

        // If client sends the resetToken, ensure it matches
        if (resetToken && user.resetToken !== resetToken) {
            throw new BadRequestException(msg.invalidResetToken);
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        // Invalidate previously issued sessions on password reset
        user.tokenVersion = (user.tokenVersion ?? 0) + 1;

        // Clear reset tokens (single-use)
        user.resetToken = undefined;
        user.resetTokenExpiresAt = undefined;
        user.resetOtp = undefined;
        user.resetOtpExpiresAt = undefined;
        await user.save();

        this.cache?.invalidateTokenVersion(user._id.toString());

        return {
            message: msg.passwordResetSuccess
        };
    }

    // --- AUTHENTICATION (STEP 1: CREDENTIALS & 2FA OTP) ---

    async login(loginData: LoginDto, lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN) {
        const msg = getMessages(lang);
        const email = loginData.email.trim().toLowerCase();
        const { password } = loginData;

        const user = await this.UserModel.findOne({ email });
        if (!user) {
            throw new UnauthorizedException(msg.invalidCredentials);
        }

        if (!user.password) {
            throw new UnauthorizedException(msg.googleAccountNotice);
        }

        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            throw new UnauthorizedException(msg.invalidCredentials);
        }

        if (user.isActive === false) {
            throw new ForbiddenException(msg.accountDeactivated);
        }

        if (!user.isVerified) {
            throw new ForbiddenException({
                statusCode: 403,
                error: 'Forbidden',
                code: 'ACCOUNT_NOT_VERIFIED',
                requiresVerification: true,
                email: user.email,
                message: msg.accountNotVerified,
            });
        }

        assertNotOtpBlocked(user, lang);

        // Generate fresh 4-digit 2FA OTP & 5 minutes expiry
        const otp = this.generateOtp();
        user.otp = otp;
        user.otpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MS);
        user.otpLastSentAt = new Date();
        await user.save();

        await this.mailService.sendOtpEmail(email, otp, lang);

        return {
            message: msg.adminLoginOtpSent,
            requiresOtp: true,
            email: user.email,
            otpExpiresInSeconds: OTP_EXPIRY_MS / 1000,
            resendCooldownSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
        };
    }

    // --- USER 2FA LOGIN VERIFICATION (STEP 2: VERIFY OTP & ISSUE TOKEN) ---

    async verifyLoginOtp(verifyOtpData: VerifyOtpDto, lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN) {
        const msg = getMessages(lang);
        const email = verifyOtpData.email.trim().toLowerCase();
        const { otp } = verifyOtpData;

        const user = await this.UserModel.findOne({ email });
        if (!user) {
            throw new NotFoundException(msg.accountNotFound);
        }

        if (user.isActive === false) {
            throw new ForbiddenException(msg.accountDeactivated);
        }

        if (!user.isVerified) {
            throw new UnauthorizedException(msg.accountNotVerified);
        }

        assertNotOtpBlocked(user, lang);

        if (!user.otp || user.otp !== otp) {
            await recordFailedOtpAttempt(user, lang);
        }

        if (user.otpExpiresAt && user.otpExpiresAt < new Date()) {
            throw new BadRequestException(msg.otpExpired);
        }

        // Clear 2FA OTP & reset failed attempts after successful login
        user.otp = undefined;
        user.otpExpiresAt = undefined;
        resetOtpAttempts(user);
        await user.save();

        const token = await this.generateUserToken(user._id, user.role, (user as any).tokenVersion ?? 0);

        return {
            message: msg.loginSuccess,
            token: token.accessToken,
            user: {
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                isVerified: user.isVerified,
            },
        };
    }

    // --- RESEND USER 2FA LOGIN OTP ---

    async resendLoginOtp(resendOtpData: ResendOtpDto, lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN) {
        const msg = getMessages(lang);
        const email = resendOtpData.email.trim().toLowerCase();

        const user = await this.UserModel.findOne({ email });
        if (!user) {
            throw new NotFoundException(msg.accountNotFound);
        }

        if (user.isActive === false) {
            throw new ForbiddenException(msg.accountDeactivated);
        }

        if (!user.isVerified) {
            throw new ForbiddenException({
                statusCode: 403,
                error: 'Forbidden',
                code: 'ACCOUNT_NOT_VERIFIED',
                requiresVerification: true,
                email: user.email,
                message: msg.accountNotVerified,
            });
        }

        assertOtpResendAllowed(user, lang);

        const otp = this.generateOtp();
        user.otp = otp;
        user.otpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MS);
        user.otpLastSentAt = new Date();
        await user.save();

        await this.mailService.sendOtpEmail(email, otp, lang);

        return {
            message: msg.otpResentSuccess,
            otpExpiresInSeconds: OTP_EXPIRY_MS / 1000,
            resendCooldownSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
        };
    }

    async logout(userId: string, lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN) {
        const msg = getMessages(lang);
        await this.UserModel.findByIdAndUpdate(userId, {
            $inc: { tokenVersion: 1 },
        }).exec();
        this.cache?.invalidateTokenVersion(userId);
        await this.remindersService?.deactivateAllUserDevices(userId);

        return {
            message: msg.logoutSuccess,
        };
    }

    async generateUserToken(userId: any, role: UserRole = UserRole.USER, tokenVersion = 0) {
        const accessToken = role === UserRole.USER
            ? this.jwtService.sign({ userId, role, tokenVersion }, { expiresIn: '180d' })
            : this.jwtService.sign({ userId, role }, { expiresIn: '1d' });

        return {
            accessToken,
        };
    }
}
