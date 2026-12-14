import { Body, Controller, Post } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { AdminAuthService } from "../services/admin-auth.service.js";
import { LoginDto } from "../dtos/login.dto.js";
import { VerifyOtpDto } from "../dtos/verify-otp.dto.js";
import { ResendOtpDto } from "../dtos/resend-otp.dto.js";
import { ForgotPasswordDto } from "../dtos/forgot-password.dto.js";
import { VerifyResetOtpDto } from "../dtos/verify-reset-otp.dto.js";
import { ResetPasswordDto } from "../dtos/reset-password.dto.js";
import { AppLanguage, Language } from "../../common/i18n/language.decorator.js";
import { Public } from "../decorators/public.decorator.js";
import {
    ApiErrorResponse,
    ApiLanguageHeader,
    ApiValidationErrorResponse,
} from "../../common/swagger/swagger.decorators.js";

@ApiTags('Admin Auth')
@ApiLanguageHeader()
@Public()
@Controller('auth/admin')
export class AdminAuthController {
    constructor(private readonly adminAuthService: AdminAuthService) { }

    @Post('login')
    @ApiOperation({
        summary: 'Admin login (Step 1: Credentials & 2FA OTP)',
        description: 'Validates admin email/password and stores a fixed 4-digit 2FA OTP (`1111`, email sending disabled temporarily) valid for 5 minutes. Proceed to `POST /auth/admin/verify-otp` to obtain the 1-day admin JWT.',
    })
    @ApiResponse({
        status: 201,
        description: 'Admin credentials verified; 2FA OTP required.',
        schema: {
            example: {
                message: 'A verification code has been sent to your email to complete login.',
                requiresOtp: true,
                email: 'info.alwadih@gmail.com',
            },
        },
    })
    @ApiValidationErrorResponse(['Please provide a valid email address.'])
    @ApiErrorResponse(401, 'Invalid credentials, non-admin account, or unverified account.', 'Invalid email or password.', 'Unauthorized')
    @ApiErrorResponse(429, 'Admin account temporarily blocked from OTP verification (1 hour).', 'Too many failed OTP attempts. Please try again in 60 minute(s).', 'Too Many Requests')
    async login(
        @Body() loginData: LoginDto,
        @Language() lang: AppLanguage,
    ) {
        return this.adminAuthService.login(loginData, lang);
    }

    @Post('verify-otp')
    @ApiOperation({
        summary: 'Verify Admin 2FA OTP (Step 2: Issue Admin JWT)',
        description: 'Verifies the 4-digit 2FA OTP (valid 5 minutes, max 5 failed attempts before 1-hour block) and returns a 1-day Admin JWT Bearer token.',
    })
    @ApiResponse({
        status: 201,
        description: 'Admin 2FA verified; returns access token and admin profile.',
        schema: {
            example: {
                message: 'Login successful.',
                token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                user: {
                    name: 'Al-Wadih',
                    email: 'info.alwadih@gmail.com',
                    role: 'admin',
                    avatar: null,
                    isVerified: true,
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid or expired OTP.', 'Invalid verification code.', 'Bad Request')
    @ApiErrorResponse(404, 'Admin account not found.', 'No account found with this email.', 'Not Found')
    @ApiErrorResponse(429, 'Too many failed OTP attempts (blocked for 1 hour).', 'Too many failed verification attempts. Your account is temporarily blocked from OTP verification for 1 hour.', 'Too Many Requests')
    async verifyOtp(
        @Body() verifyOtpData: VerifyOtpDto,
        @Language() lang: AppLanguage,
    ) {
        return this.adminAuthService.verifyOtp(verifyOtpData, lang);
    }

    @Post('resend-otp')
    @ApiOperation({
        summary: 'Resend Admin 2FA login OTP',
        description: 'Regenerates the fixed 4-digit 2FA login OTP (`1111`, email sending disabled temporarily) with a 5-minute expiry for the admin account. Enforces a 2-minute cooldown between resends.',
    })
    @ApiResponse({
        status: 201,
        description: 'Admin OTP resent.',
        schema: {
            example: {
                message: 'Verification OTP resent successfully.',
            },
        },
    })
    @ApiValidationErrorResponse(['Please provide a valid email address.'])
    @ApiErrorResponse(404, 'Admin account not found.', 'No account found with this email.', 'Not Found')
    @ApiErrorResponse(429, 'Resend cooldown active (2 minutes) or account temporarily blocked (1 hour).', 'Please wait 120 second(s) before requesting a new verification code.', 'Too Many Requests')
    async resendOtp(
        @Body() resendOtpData: ResendOtpDto,
        @Language() lang: AppLanguage,
    ) {
        return this.adminAuthService.resendOtp(resendOtpData, lang);
    }

    @Post('forgot-password')
    @ApiOperation({
        summary: 'Admin forgot password (Step 1: Send Reset OTP)',
        description: 'Generates the fixed 4-digit password reset OTP (`1111`, email sending disabled temporarily, valid 5 minutes) for an admin account.',
    })
    @ApiResponse({
        status: 201,
        description: 'Admin password reset OTP generated.',
        schema: {
            example: {
                message: 'Password reset OTP has been sent to your email.',
            },
        },
    })
    @ApiValidationErrorResponse(['Please provide a valid email address.'])
    @ApiErrorResponse(404, 'Admin email not found.', 'Email address not found.', 'Not Found')
    async forgotPassword(
        @Body() forgotPasswordData: ForgotPasswordDto,
        @Language() lang: AppLanguage,
    ) {
        return this.adminAuthService.forgotPassword(forgotPasswordData, lang);
    }

    @Post('resend-reset-otp')
    @ApiOperation({
        summary: 'Resend Admin password reset OTP',
        description: 'Regenerates the fixed 4-digit password reset OTP (`1111`, email sending disabled temporarily, valid 5 minutes) for the admin account. Enforces a 2-minute cooldown between resends.',
    })
    @ApiResponse({
        status: 201,
        description: 'Admin reset OTP resent.',
        schema: {
            example: {
                message: 'Password reset OTP resent successfully.',
            },
        },
    })
    @ApiValidationErrorResponse(['Please provide a valid email address.'])
    @ApiErrorResponse(404, 'Admin email not found.', 'Email address not found.', 'Not Found')
    @ApiErrorResponse(429, 'Resend cooldown active (2 minutes) or account temporarily blocked (1 hour).', 'Please wait 120 second(s) before requesting a new verification code.', 'Too Many Requests')
    async resendResetOtp(
        @Body() resendResetOtpData: ResendOtpDto,
        @Language() lang: AppLanguage,
    ) {
        return this.adminAuthService.resendResetOtp(resendResetOtpData, lang);
    }

    @Post('verify-reset-otp')
    @ApiOperation({
        summary: 'Verify Admin password reset OTP (Step 2)',
        description: 'Validates the admin reset OTP and returns a temporary `resetToken`.',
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
    @ApiErrorResponse(400, 'Invalid or expired OTP.', 'Invalid verification code.', 'Bad Request')
    @ApiErrorResponse(404, 'Admin email not found.', 'Email address not found.', 'Not Found')
    @ApiErrorResponse(429, 'Too many failed OTP attempts (blocked for 1 hour).', 'Too many failed verification attempts. Your account is temporarily blocked from OTP verification for 1 hour.', 'Too Many Requests')
    async verifyResetOtp(
        @Body() verifyResetOtpData: VerifyResetOtpDto,
        @Language() lang: AppLanguage,
    ) {
        return this.adminAuthService.verifyResetOtp(verifyResetOtpData, lang);
    }

    @Post('reset-password')
    @ApiOperation({
        summary: 'Reset Admin password (Step 3)',
        description: 'Sets a new password for the admin account after reset OTP verification.',
    })
    @ApiResponse({
        status: 201,
        description: 'Admin password reset successfully.',
        schema: {
            example: {
                message: 'Password has been reset successfully.',
            },
        },
    })
    @ApiErrorResponse(400, 'Reset session expired, invalid reset token, or weak password.', 'Reset session expired. Please request a new OTP.', 'Bad Request')
    @ApiErrorResponse(404, 'Admin email not found.', 'Email address not found.', 'Not Found')
    async resetPassword(
        @Body() resetPasswordData: ResetPasswordDto,
        @Language() lang: AppLanguage,
    ) {
        return this.adminAuthService.resetPassword(resetPasswordData, lang);
    }
}
