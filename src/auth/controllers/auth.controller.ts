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
        description: 'Creates a new unverified user account (or updates an unverified existing registration) and stores a 4-digit OTP.',
    })
    @ApiResponse({
        status: 201,
        description: 'User registered successfully; OTP verification required.',
        schema: {
            example: {
                message: 'Account registered successfully. Please check your email for verification OTP.',
            },
        },
    })
    @ApiErrorResponse(400, 'Account already exists or validation failed.', 'Account already exists with this email.', 'Bad Request')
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
        summary: 'Resend account verification OTP',
        description: 'Generates a fresh 4-digit verification OTP with a 5-minute expiry for an unverified user account. Enforces a 2-minute cooldown between resends.',
    })
    @ApiResponse({
        status: 201,
        description: 'OTP resent successfully.',
        schema: {
            example: {
                message: 'Verification OTP resent successfully.',
            },
        },
    })
    @ApiValidationErrorResponse(['Please provide a valid email address.'])
    @ApiErrorResponse(404, 'Account not found.', 'No account found with this email.', 'Not Found')
    @ApiErrorResponse(429, 'Resend cooldown active (2 minutes) or account temporarily blocked (1 hour).', 'Please wait 120 second(s) before requesting a new verification code.', 'Too Many Requests')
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
        description: 'Generates a 4-digit password reset OTP for a registered user email.',
    })
    @ApiResponse({
        status: 201,
        description: 'Password reset OTP generated.',
        schema: {
            example: {
                message: 'Password reset OTP has been sent to your email.',
            },
        },
    })
    @ApiValidationErrorResponse(['Please provide a valid email address.'])
    @ApiErrorResponse(404, 'Email not found.', 'Email address not found.', 'Not Found')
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
        description: 'Regenerates a fresh 4-digit password reset OTP with a 5-minute expiry. Enforces a 2-minute cooldown between resends.',
    })
    @ApiResponse({
        status: 201,
        description: 'Password reset OTP resent.',
        schema: {
            example: {
                message: 'Password reset OTP resent successfully.',
            },
        },
    })
    @ApiValidationErrorResponse(['Please provide a valid email address.'])
    @ApiErrorResponse(404, 'Email not found.', 'Email address not found.', 'Not Found')
    @ApiErrorResponse(429, 'Resend cooldown active (2 minutes) or account temporarily blocked (1 hour).', 'Please wait 120 second(s) before requesting a new verification code.', 'Too Many Requests')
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
            },
        },
    })
    @ApiValidationErrorResponse(['Please provide a valid email address.'])
    @ApiErrorResponse(401, 'Invalid credentials, Google-only account, or unverified account.', 'Invalid email or password.', 'Unauthorized')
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
    @ApiErrorResponse(429, 'Resend cooldown active (2 minutes) or account temporarily blocked (1 hour).', 'Please wait 120 second(s) before requesting a new verification code.', 'Too Many Requests')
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
