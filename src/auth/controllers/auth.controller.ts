import { Body, Controller, Post, Req } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { AuthService } from "../services/auth.service.js";
import { SignupDto } from "../dtos/signup.dto.js";
import { LoginDto } from "../dtos/login.dto.js";
import { VerifyOtpDto } from "../dtos/verify-otp.dto.js";
import { ResendOtpDto } from "../dtos/resend-otp.dto.js";
import { ForgotPasswordDto } from "../dtos/forgot-password.dto.js";
import { VerifyResetOtpDto } from "../dtos/verify-reset-otp.dto.js";
import { ResetPasswordDto } from "../dtos/reset-password.dto.js";
import { GoogleAuthDto } from "../dtos/google-auth.dto.js";
import { AppLanguage, Language } from "../../common/i18n/language.decorator.js";
import { Public } from "../decorators/public.decorator.js";
import {
    ApiErrorResponse,
    ApiLanguageHeader,
    ApiProtectedAuth,
    ApiValidationErrorResponse,
} from "../../common/swagger/swagger.decorators.js";

@ApiTags('User Auth')
@ApiLanguageHeader()
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Public()
    @Post('signup')
    @ApiOperation({
        summary: 'Register a new user account',
        description:
            'Creates a pending unverified user account (`isVerified: false`) and emails a random 4-digit OTP (5-minute TTL). ' +
            'If an unverified account already exists for the same email, enforces the 15-minute resend cooldown, updates details, invalidates the prior OTP, and issues a fresh OTP. ' +
            'Verified accounts are never modified or downgraded (returns 400).',
    })
    @ApiResponse({
        status: 201,
        description: 'User registered successfully; OTP verification required.',
        schema: {
            example: {
                message: 'Account registered successfully. A verification code has been sent to your email.',
                requiresVerification: true,
                email: 'user@example.com',
                otpExpiresInSeconds: 300,
                resendCooldownSeconds: 900,
            },
        },
    })
    @ApiErrorResponse(400, 'Verified account already exists or validation failed.', 'An account with this email address already exists.', 'Bad Request')
    @ApiErrorResponse(429, 'Resend cooldown active (15 minutes) or account temporarily blocked (1 hour).', 'Please wait 15 minute(s) before requesting a new verification code.', 'Too Many Requests')
    async signup(
        @Body() signupData: SignupDto,
        @Language() lang: AppLanguage,
    ) {
        return this.authService.signup(signupData, lang);
    }

    @Public()
    @Post('verify-otp')
    @ApiOperation({
        summary: 'Verify user account OTP',
        description: 'Validates the 4-digit verification OTP and activates the user account.',
    })
    @ApiResponse({
        status: 201,
        description: 'Account verified successfully (or already verified).',
        schema: {
            example: {
                message: 'Account verified successfully.',
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid/expired OTP or validation failed.', 'Invalid verification code.', 'Bad Request')
    @ApiErrorResponse(404, 'Account not found.', 'No account found with this email.', 'Not Found')
    @ApiErrorResponse(429, 'Too many failed OTP attempts (blocked for 1 hour).', 'Too many failed verification attempts. Your account is temporarily blocked from OTP verification for 1 hour.', 'Too Many Requests')
    async verifyOtp(
        @Body() verifyOtpData: VerifyOtpDto,
        @Language() lang: AppLanguage,
    ) {
        return this.authService.verifyOtp(verifyOtpData, lang);
    }

    @Public()
    @Post('resend-otp')
    @ApiOperation({
        summary: 'Resend account verification OTP (unverified account recovery)',
        description:
            'Generates and emails a fresh random 4-digit verification OTP (5-minute TTL, invalidating any prior code) for an existing unverified user account. ' +
            'Enforces a 15-minute cooldown and 1-hour block policy. Returns a neutral response for unknown or already-verified emails to prevent account enumeration and never downgrades verified accounts.',
    })
    @ApiResponse({
        status: 201,
        description: 'Neutral confirmation response (fresh OTP sent only if an unverified account exists).',
        schema: {
            example: {
                message: 'If an unverified account exists for this email, a new verification code has been sent.',
                otpExpiresInSeconds: 300,
                resendCooldownSeconds: 900,
            },
        },
    })
    @ApiValidationErrorResponse(['Please provide a valid email address.'])
    @ApiErrorResponse(429, 'Resend cooldown active (15 minutes) or account temporarily blocked (1 hour).', 'Please wait 15 minute(s) before requesting a new verification code.', 'Too Many Requests')
    async resendOtp(
        @Body() resendOtpData: ResendOtpDto,
        @Language() lang: AppLanguage,
    ) {
        return this.authService.resendOtp(resendOtpData, lang);
    }

    @Public()
    @Post('google')
    @ApiOperation({
        summary: 'Authenticate with Google',
        description: 'Registers a new user or logs in an existing user using a Google OAuth2 ID token, access token, or One Tap credential.',
    })
    @ApiResponse({
        status: 201,
        description: 'Google authentication succeeded; returns JWT token (valid 180 days) and user details.',
        schema: {
            example: {
                message: 'Google authentication successful.',
                token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                user: {
                    id: '674123abc456def789012345',
                    name: 'Ahmed Ali',
                    email: 'ahmed@gmail.com',
                    avatar: 'https://lh3.googleusercontent.com/...',
                    isVerified: true,
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Google token missing from request body.', 'Google token is required.', 'Bad Request')
    @ApiErrorResponse(401, 'Invalid or expired Google token.', 'Google authentication failed.', 'Unauthorized')
    async googleAuth(
        @Body() googleAuthData: GoogleAuthDto,
        @Language() lang: AppLanguage,
    ) {
        return this.authService.googleAuth(googleAuthData, lang);
    }

    @Public()
    @Post('forgot-password')
    @ApiOperation({
        summary: 'Request password reset OTP (Step 1)',
        description:
            'Generates and emails a 4-digit password reset OTP (5-minute TTL) if an active account exists for the email. Enforces a 15-minute cooldown between requests and returns a neutral response to prevent account enumeration.',
    })
    @ApiResponse({
        status: 201,
        description: 'Neutral password reset confirmation response.',
        schema: {
            example: {
                message: 'If an account exists for this email, a password reset code has been sent.',
                otpExpiresInSeconds: 300,
                resendCooldownSeconds: 900,
            },
        },
    })
    @ApiValidationErrorResponse(['Please provide a valid email address.'])
    async forgotPassword(
        @Body() forgotPasswordData: ForgotPasswordDto,
        @Language() lang: AppLanguage,
    ) {
        return this.authService.forgotPassword(forgotPasswordData, lang);
    }

    @Public()
    @Post('resend-reset-otp')
    @ApiOperation({
        summary: 'Resend password reset OTP',
        description:
            'Regenerates a fresh 4-digit password reset OTP with a 5-minute expiry if an active account exists. Enforces a 15-minute cooldown and returns a neutral response to prevent account enumeration.',
    })
    @ApiResponse({
        status: 201,
        description: 'Neutral password reset resend confirmation response.',
        schema: {
            example: {
                message: 'If an account exists for this email, a password reset code has been sent.',
                otpExpiresInSeconds: 300,
                resendCooldownSeconds: 900,
            },
        },
    })
    @ApiValidationErrorResponse(['Please provide a valid email address.'])
    @ApiErrorResponse(429, 'Resend cooldown active (15 minutes) or account temporarily blocked (1 hour).', 'Please wait 15 minute(s) before requesting a new verification code.', 'Too Many Requests')
    async resendResetOtp(
        @Body() resendResetOtpData: ResendOtpDto,
        @Language() lang: AppLanguage,
    ) {
        return this.authService.resendResetOtp(resendResetOtpData, lang);
    }

    @Public()
    @Post('verify-reset-otp')
    @ApiOperation({
        summary: 'Verify password reset OTP (Step 2)',
        description: 'Validates the reset OTP and issues a temporary 15-minute `resetToken`.',
    })
    @ApiResponse({
        status: 201,
        description: 'Reset OTP verified; returns temporary resetToken.',
        schema: {
            example: {
                message: 'OTP verified successfully. You may now reset your password.',
                resetToken: '9f8e7d6c5b4a3210...',
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid or expired reset OTP.', 'Invalid verification code.', 'Bad Request')
    @ApiErrorResponse(404, 'Email not found.', 'Email address not found.', 'Not Found')
    @ApiErrorResponse(429, 'Too many failed OTP attempts (blocked for 1 hour).', 'Too many failed verification attempts. Your account is temporarily blocked from OTP verification for 1 hour.', 'Too Many Requests')
    async verifyResetOtp(
        @Body() verifyResetOtpData: VerifyResetOtpDto,
        @Language() lang: AppLanguage,
    ) {
        return this.authService.verifyResetOtp(verifyResetOtpData, lang);
    }

    @Public()
    @Post('reset-password')
    @ApiOperation({
        summary: 'Reset user password (Step 3)',
        description: 'Updates the user password after reset OTP verification.',
    })
    @ApiResponse({
        status: 201,
        description: 'Password updated successfully.',
        schema: {
            example: {
                message: 'Password has been reset successfully.',
            },
        },
    })
    @ApiErrorResponse(400, 'Reset session expired, invalid reset token, or weak password.', 'Reset session expired. Please request a new OTP.', 'Bad Request')
    @ApiErrorResponse(404, 'Email not found.', 'Email address not found.', 'Not Found')
    async resetPassword(
        @Body() resetPasswordData: ResetPasswordDto,
        @Language() lang: AppLanguage,
    ) {
        return this.authService.resetPassword(resetPasswordData, lang);
    }

    @Public()
    @Post('login')
    @ApiOperation({
        summary: 'User login (Step 1: Credentials & 2FA OTP)',
        description: 'Authenticates a verified user using email and password and generates a 4-digit 2FA OTP valid for 5 minutes. Proceed to `POST /auth/verify-login-otp` to obtain the 180-day user JWT.',
    })
    @ApiResponse({
        status: 201,
        description: 'User credentials verified; 2FA OTP required.',
        schema: {
            example: {
                message: 'A verification code has been sent to your email to complete login.',
                requiresOtp: true,
                email: 'user@example.com',
                otpExpiresInSeconds: 300,
                resendCooldownSeconds: 900,
            },
        },
    })
    @ApiValidationErrorResponse(['Please provide a valid email address.'])
    @ApiErrorResponse(401, 'Invalid credentials or Google-only account.', 'Invalid email or password.', 'Unauthorized')
    @ApiResponse({
        status: 403,
        description: 'Account exists with valid password but email is not verified yet. Client should navigate to OTP verification and call `POST /auth/resend-otp`.',
        schema: {
            example: {
                statusCode: 403,
                error: 'Forbidden',
                code: 'ACCOUNT_NOT_VERIFIED',
                requiresVerification: true,
                email: 'user@example.com',
                message: 'Account is not verified. Please verify your email before logging in.',
            },
        },
    })
    @ApiErrorResponse(429, 'Account temporarily blocked from OTP verification (1 hour).', 'Too many failed OTP attempts. Please try again in 60 minute(s).', 'Too Many Requests')
    async login(
        @Body() loginData: LoginDto,
        @Language() lang: AppLanguage,
    ) {
        return this.authService.login(loginData, lang);
    }

    @Public()
    @Post('verify-login-otp')
    @ApiOperation({
        summary: 'Verify User 2FA login OTP (Step 2: Issue User JWT)',
        description: 'Verifies the 4-digit login OTP (valid 5 minutes, max 5 failed attempts before 1-hour block) and issues a long-lived JWT token (180 days).',
    })
    @ApiResponse({
        status: 201,
        description: 'Login 2FA OTP verified; returns access token and user profile.',
        schema: {
            example: {
                message: 'Login successful.',
                token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                user: {
                    name: 'Ahmed Ali',
                    email: 'user@example.com',
                    avatar: null,
                    isVerified: true,
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid or expired OTP.', 'Invalid verification code.', 'Bad Request')
    @ApiErrorResponse(401, 'Account not verified.', 'Account is not verified. Please verify your email before logging in.', 'Unauthorized')
    @ApiErrorResponse(404, 'Account not found.', 'Account not found with the provided email.', 'Not Found')
    @ApiErrorResponse(429, 'Too many failed OTP attempts (blocked for 1 hour).', 'Too many failed verification attempts. Your account is temporarily blocked from OTP verification for 1 hour.', 'Too Many Requests')
    async verifyLoginOtp(
        @Body() verifyOtpData: VerifyOtpDto,
        @Language() lang: AppLanguage,
    ) {
        return this.authService.verifyLoginOtp(verifyOtpData, lang);
    }

    @Public()
    @Post('resend-login-otp')
    @ApiOperation({
        summary: 'Resend User 2FA login OTP',
        description: 'Regenerates a fresh 4-digit login OTP valid for 5 minutes. Enforces a 2-minute cooldown between resend requests.',
    })
    @ApiResponse({
        status: 201,
        description: 'Login OTP resent successfully.',
        schema: {
            example: {
                message: 'A new verification code has been sent to your email.',
            },
        },
    })
    @ApiValidationErrorResponse(['Please provide a valid email address.'])
    @ApiErrorResponse(401, 'Account not verified.', 'Account is not verified. Please verify your email before logging in.', 'Unauthorized')
    @ApiErrorResponse(404, 'Account not found.', 'Account not found with the provided email.', 'Not Found')
    @ApiErrorResponse(429, 'Resend cooldown active (15 minutes) or account temporarily blocked (1 hour).', 'Please wait 15 minute(s) before requesting a new verification code.', 'Too Many Requests')
    async resendLoginOtp(
        @Body() resendOtpData: ResendOtpDto,
        @Language() lang: AppLanguage,
    ) {
        return this.authService.resendLoginOtp(resendOtpData, lang);
    }

    @Post('logout')
    @ApiProtectedAuth()
    @ApiOperation({
        summary: 'Logout user and invalidate active tokens',
        description: 'Increments the user `tokenVersion`, immediately invalidating all previously issued JWT tokens for this user.',
    })
    @ApiResponse({
        status: 201,
        description: 'Logged out successfully.',
        schema: {
            example: {
                message: 'Logged out successfully.',
            },
        },
    })
    async logout(
        @Req() req: any,
        @Language() lang: AppLanguage,
    ) {
        return this.authService.logout(req.user.userId, lang);
    }
}
