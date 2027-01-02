import { BadRequestException, HttpException, HttpStatus } from '@nestjs/common';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import { getMessages } from '../../common/i18n/messages.js';
import { User } from '../schemas/user.schema.js';

export const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
export const OTP_MAX_FAILED_ATTEMPTS = 5;
export const OTP_BLOCK_DURATION_MS = 60 * 60 * 1000; // 1 hour
export const OTP_RESEND_COOLDOWN_MS = 15 * 60 * 1000; // 15 minutes (900 seconds)

/**
 * Checks whether the user is currently blocked from OTP operations.
 * Automatically clears expired blocks so the user can verify again after 1 hour.
 */
export function assertNotOtpBlocked(
    user: User,
    lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
): void {
    const now = Date.now();
    if (user.otpBlockedUntil) {
        const blockedUntilMs = new Date(user.otpBlockedUntil).getTime();
        if (blockedUntilMs > now) {
            const remainingMinutes = Math.ceil((blockedUntilMs - now) / (60 * 1000));
            const message =
                lang === AppLanguage.AR
                    ? `تم تجاوز الحد الأقصى لمحاولات التحقق الفاشلة. يرجى المحاولة بعد ${remainingMinutes} دقيقة.`
                    : `Too many failed OTP attempts. Please try again in ${remainingMinutes} minute(s).`;
            throw new HttpException(message, HttpStatus.TOO_MANY_REQUESTS);
        }

        // Block period expired — automatically unlock and reset failed attempts
        user.otpFailedAttempts = 0;
        user.otpBlockedUntil = undefined;
    }
}

/**
 * Enforces a 15-minute cooldown between consecutive OTP resend requests (and checks block status).
 */
export function assertOtpResendAllowed(
    user: User,
    lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
): void {
    assertNotOtpBlocked(user, lang);

    if (user.otpLastSentAt) {
        const elapsedMs = Date.now() - new Date(user.otpLastSentAt).getTime();
        if (elapsedMs < OTP_RESEND_COOLDOWN_MS) {
            const remainingSeconds = Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsedMs) / 1000);
            const remainingMinutes = Math.ceil(remainingSeconds / 60);
            const message =
                remainingSeconds >= 60
                    ? lang === AppLanguage.AR
                        ? `يرجى الانتظار ${remainingMinutes} دقيقة قبل طلب رمز تحقق جديد.`
                        : `Please wait ${remainingMinutes} minute(s) before requesting a new verification code.`
                    : lang === AppLanguage.AR
                        ? `يرجى الانتظار ${remainingSeconds} ثانية قبل طلب رمز تحقق جديد.`
                        : `Please wait ${remainingSeconds} second(s) before requesting a new verification code.`;
            throw new HttpException(message, HttpStatus.TOO_MANY_REQUESTS);
        }
    }
}

/**
 * Increments failed OTP attempts and blocks the user for 1 hour upon reaching 5 failed attempts.
 */
export async function recordFailedOtpAttempt(
    user: User,
    lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
): Promise<never> {
    const msg = getMessages(lang);
    const attempts = (user.otpFailedAttempts ?? 0) + 1;
    user.otpFailedAttempts = attempts;

    if (attempts >= OTP_MAX_FAILED_ATTEMPTS) {
        user.otpBlockedUntil = new Date(Date.now() + OTP_BLOCK_DURATION_MS);
        await user.save();
        throw new HttpException(msg.otpBlocked, HttpStatus.TOO_MANY_REQUESTS);
    }

    await user.save();
    throw new BadRequestException(msg.invalidOtp);
}

/**
 * Resets failed OTP attempt counters after a successful verification.
 */
export function resetOtpAttempts(user: User): void {
    user.otpFailedAttempts = 0;
    user.otpBlockedUntil = undefined;
}
