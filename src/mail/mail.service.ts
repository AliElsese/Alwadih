import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { Transporter } from 'nodemailer';
import { AppLanguage } from '../common/i18n/language.decorator.js';
import { getMessages } from '../common/i18n/messages.js';

@Injectable()
export class MailService {
    private readonly logger = new Logger(MailService.name);
    private transporter: Transporter;

    constructor(private readonly configService: ConfigService) {
        const user = this.configService.get<string>('mail.user') || this.configService.get<string>('EMAIL_USER');
        const pass = this.configService.get<string>('mail.pass') || this.configService.get<string>('EMAIL_PASS');
        const host = this.configService.get<string>('mail.host') || this.configService.get<string>('EMAIL_HOST') || 'smtp.gmail.com';
        const port = Number(this.configService.get<number>('mail.port') || this.configService.get<number>('EMAIL_PORT') || 587);

        const isGmail = host.toLowerCase().includes('gmail');

        this.transporter = nodemailer.createTransport(
            isGmail
                ? {
                    service: 'gmail',
                    auth: user && pass ? { user, pass } : undefined,
                    connectionTimeout: 8_000,
                    greetingTimeout: 8_000,
                    socketTimeout: 10_000,
                }
                : {
                    host,
                    port,
                    secure: port === 465,
                    auth: user && pass ? { user, pass } : undefined,
                    connectionTimeout: 8_000,
                    greetingTimeout: 8_000,
                    socketTimeout: 10_000,
                }
        );
    }

    private parseSender(fromHeader: string): { name: string; email: string } {
        const match = fromHeader.match(/^\s*"?([^"<]+?)"?\s*<\s*([^>\s]+)\s*>\s*$/);
        if (match) {
            return { name: match[1].trim(), email: match[2].trim() };
        }
        return { name: 'Alwadih', email: fromHeader.trim() };
    }

    private async dispatchOtpEmail(
        to: string,
        subject: string,
        html: string,
        contextLabel: string,
        lang: AppLanguage | 'ar' | 'en',
    ): Promise<void> {
        const msg = getMessages(lang);
        const brevoApiKey = (
            this.configService.get<string>('mail.brevoApiKey') ||
            this.configService.get<string>('BREVO_API_KEY') ||
            process.env.BREVO_API_KEY
        )?.trim();
        const resendApiKey = (
            this.configService.get<string>('mail.resendApiKey') ||
            this.configService.get<string>('RESEND_API_KEY') ||
            process.env.RESEND_API_KEY
        )?.trim();
        const from =
            this.configService.get<string>('mail.from') ||
            this.configService.get<string>('EMAIL_FROM') ||
            '"Alwadih" <info.alwadih@gmail.com>';

        if (brevoApiKey) {
            try {
                const sender = this.parseSender(from);
                const response = await fetch('https://api.brevo.com/v3/smtp/email', {
                    method: 'POST',
                    headers: {
                        'api-key': brevoApiKey,
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                    },
                    body: JSON.stringify({
                        sender,
                        to: [{ email: to }],
                        subject,
                        htmlContent: html,
                    }),
                    signal: AbortSignal.timeout(10_000),
                });

                if (!response.ok) {
                    const errorBody = await response.text().catch(() => '');
                    this.logger.error(
                        `Brevo API failed to send ${contextLabel} to ${to} (${response.status}): ${errorBody}`,
                    );
                    throw new ServiceUnavailableException(msg.otpEmailDeliveryFailed);
                }

                this.logger.log(`${contextLabel} successfully sent to ${to} via Brevo`);
                return;
            } catch (error) {
                if (error instanceof ServiceUnavailableException) {
                    throw error;
                }
                this.logger.error(`Brevo API error sending ${contextLabel} to ${to}:`, error);
                throw new ServiceUnavailableException(msg.otpEmailDeliveryFailed);
            }
        }

        if (resendApiKey) {
            try {
                const response = await fetch('https://api.resend.com/emails', {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${resendApiKey}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        from,
                        to: [to],
                        subject,
                        html,
                    }),
                    signal: AbortSignal.timeout(10_000),
                });

                if (!response.ok) {
                    const errorBody = await response.text().catch(() => '');
                    this.logger.error(
                        `Resend API failed to send ${contextLabel} to ${to} (${response.status}): ${errorBody}`,
                    );
                    throw new ServiceUnavailableException(msg.otpEmailDeliveryFailed);
                }

                this.logger.log(`${contextLabel} successfully sent to ${to} via Resend`);
                return;
            } catch (error) {
                if (error instanceof ServiceUnavailableException) {
                    throw error;
                }
                this.logger.error(`Resend API error sending ${contextLabel} to ${to}:`, error);
                throw new ServiceUnavailableException(msg.otpEmailDeliveryFailed);
            }
        }

        // Fallback to Gmail / SMTP via Nodemailer when RESEND_API_KEY is not configured
        const user = this.configService.get<string>('mail.user') || this.configService.get<string>('EMAIL_USER');
        const pass = this.configService.get<string>('mail.pass') || this.configService.get<string>('EMAIL_PASS');

        if (!user || !pass) {
            this.logger.error(
                `Neither RESEND_API_KEY nor EMAIL_USER/EMAIL_PASS is configured; cannot deliver ${contextLabel} to ${to}.`,
            );
            throw new ServiceUnavailableException(msg.otpEmailDeliveryFailed);
        }

        try {
            await this.transporter.sendMail({
                from,
                to,
                subject,
                html,
            });
            this.logger.log(`${contextLabel} successfully sent to ${to} via SMTP`);
        } catch (error) {
            this.logger.error(`Failed to send ${contextLabel} to ${to} via SMTP:`, error);
            throw new ServiceUnavailableException(msg.otpEmailDeliveryFailed);
        }
    }

    async sendOtpEmail(to: string, otp: string, lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN): Promise<void> {
        const isArabic = lang === AppLanguage.AR;
        const subject = isArabic ? 'رمز تأكيد الحساب الخاص بك' : 'Your Verification Code (OTP)';

        const html = isArabic
            ? `
                <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px; text-align: right;">
                    <h2 style="color: #1a202c; text-align: center; margin-bottom: 8px;">تأكيد الحساب</h2>
                    <p style="color: #4a5568; font-size: 15px;">مرحباً بك،</p>
                    <p style="color: #4a5568; font-size: 15px;">شكراً لاستخدامك تطبيق الواضح. استخدم رمز التحقق التالي للمتابعة:</p>
                    <div style="text-align: center; margin: 28px 0;">
                        <span style="display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #2563eb; background-color: #eff6ff; padding: 12px 24px; border-radius: 8px; border: 1px dashed #93c5fd;">
                            ${otp}
                        </span>
                    </div>
                    <p style="color: #718096; font-size: 13px; text-align: center;">صلاحية هذا الرمز <strong>5 دقائق</strong>. إذا لم تطلب هذا الرمز، يرجى تجاهل هذه الرسالة.</p>
                </div>
            `
            : `
                <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
                    <h2 style="color: #1a202c; text-align: center; margin-bottom: 8px;">Verification Code</h2>
                    <p style="color: #4a5568; font-size: 15px;">Hello,</p>
                    <p style="color: #4a5568; font-size: 15px;">Use the OTP code below to continue:</p>
                    <div style="text-align: center; margin: 28px 0;">
                        <span style="display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #2563eb; background-color: #eff6ff; padding: 12px 24px; border-radius: 8px; border: 1px dashed #93c5fd;">
                            ${otp}
                        </span>
                    </div>
                    <p style="color: #718096; font-size: 13px; text-align: center;">This code will expire in <strong>5 minutes</strong>. If you did not request this code, please ignore this email.</p>
                </div>
            `;

        await this.dispatchOtpEmail(to, subject, html, 'OTP email', lang);
    }

    async sendAdminLoginOtpEmail(to: string, otp: string, lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN): Promise<void> {
        const isArabic = lang === AppLanguage.AR;
        const subject = isArabic ? 'رمز التحقق لتسجيل دخول المشرف' : 'Admin Login Verification Code (OTP)';

        const html = isArabic
            ? `
                <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #dbeafe; border-radius: 8px; text-align: right;">
                    <h2 style="color: #1e40af; text-align: center; margin-bottom: 8px;">تسجيل دخول المشرف</h2>
                    <p style="color: #4a5568; font-size: 15px;">مرحباً،</p>
                    <p style="color: #4a5568; font-size: 15px;">استخدم رمز التحقق التالي لإتمام تسجيل الدخول إلى لوحة التحكم:</p>
                    <div style="text-align: center; margin: 28px 0;">
                        <span style="display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1e40af; background-color: #eff6ff; padding: 12px 24px; border-radius: 8px; border: 1px dashed #93c5fd;">
                            ${otp}
                        </span>
                    </div>
                    <p style="color: #718096; font-size: 13px; text-align: center;">صلاحية هذا الرمز <strong>5 دقائق</strong>. إذا لم تكن قد طلبت تسجيل الدخول، يرجى تأمين حسابك فوراً.</p>
                </div>
            `
            : `
                <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #dbeafe; border-radius: 8px;">
                    <h2 style="color: #1e40af; text-align: center; margin-bottom: 8px;">Admin Login Verification</h2>
                    <p style="color: #4a5568; font-size: 15px;">Hello,</p>
                    <p style="color: #4a5568; font-size: 15px;">Use the following verification code to complete your admin login:</p>
                    <div style="text-align: center; margin: 28px 0;">
                        <span style="display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1e40af; background-color: #eff6ff; padding: 12px 24px; border-radius: 8px; border: 1px dashed #93c5fd;">
                            ${otp}
                        </span>
                    </div>
                    <p style="color: #718096; font-size: 13px; text-align: center;">This code will expire in <strong>5 minutes</strong>. If you did not attempt to log in, please secure your account immediately.</p>
                </div>
            `;

        await this.dispatchOtpEmail(to, subject, html, 'Admin login OTP email', lang);
    }

    async sendPasswordResetOtpEmail(to: string, otp: string, lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN): Promise<void> {
        const isArabic = lang === AppLanguage.AR;
        const subject = isArabic ? 'رمز إعادة تعيين كلمة المرور' : 'Password Reset Verification Code (OTP)';

        const html = isArabic
            ? `
                <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #fee2e2; border-radius: 8px; text-align: right;">
                    <h2 style="color: #dc2626; text-align: center; margin-bottom: 8px;">طلب إعادة تعيين كلمة المرور</h2>
                    <p style="color: #4a5568; font-size: 15px;">مرحباً بك،</p>
                    <p style="color: #4a5568; font-size: 15px;">تلقينا طلباً لإعادة تعيين كلمة المرور الخاصة بحسابك. استخدم الرمز التالي للمتابعة:</p>
                    <div style="text-align: center; margin: 28px 0;">
                        <span style="display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #dc2626; background-color: #fef2f2; padding: 12px 24px; border-radius: 8px; border: 1px dashed #fca5a5;">
                            ${otp}
                        </span>
                    </div>
                    <p style="color: #718096; font-size: 13px; text-align: center;">صلاحية هذا الرمز <strong>5 دقائق</strong>. إذا لم تطلب إعادة تعيين كلمة المرور، يرجى تجاهل هذه الرسالة أو تأمين حسابك.</p>
                </div>
            `
            : `
                <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #fee2e2; border-radius: 8px;">
                    <h2 style="color: #dc2626; text-align: center; margin-bottom: 8px;">Password Reset Request</h2>
                    <p style="color: #4a5568; font-size: 15px;">Hello,</p>
                    <p style="color: #4a5568; font-size: 15px;">We received a request to reset your password. Use the OTP code below to proceed:</p>
                    <div style="text-align: center; margin: 28px 0;">
                        <span style="display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #dc2626; background-color: #fef2f2; padding: 12px 24px; border-radius: 8px; border: 1px dashed #fca5a5;">
                            ${otp}
                        </span>
                    </div>
                    <p style="color: #718096; font-size: 13px; text-align: center;">This code will expire in <strong>5 minutes</strong>. If you did not request a password reset, please ignore this email or secure your account.</p>
                </div>
            `;

        await this.dispatchOtpEmail(to, subject, html, 'Password reset OTP email', lang);
    }
}
