import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BadRequestException, ForbiddenException, HttpException, HttpStatus } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service.js';
import { AdminAuthService } from './admin-auth.service.js';
import { UserRole } from '../enums/auth.enum.js';
import { Types } from 'mongoose';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import {
    OTP_BLOCK_DURATION_MS,
    OTP_EXPIRY_MS,
    OTP_RESEND_COOLDOWN_MS,
} from '../utils/otp-security.util.js';

describe('AuthService - Logout & Token Expiration', () => {
    let service: AuthService;
    let mockUserModel: any;
    let mockJwtService: any;
    let mockMailService: any;
    let mockConfigService: any;

    const mockUserId = new Types.ObjectId();

    beforeEach(() => {
        mockUserModel = {
            findOne: vi.fn(),
            findById: vi.fn(),
            findByIdAndUpdate: vi.fn(),
            create: vi.fn(),
        };

        mockJwtService = {
            sign: vi.fn().mockImplementation((payload: any, options: any) => {
                return `signed-token-${options.expiresIn}-${payload.tokenVersion ?? 'noversion'}`;
            }),
            verify: vi.fn(),
        };

        mockMailService = {
            sendOtpEmail: vi.fn(),
            sendPasswordResetOtpEmail: vi.fn(),
        };

        mockConfigService = {
            get: vi.fn(),
        };

        service = new AuthService(
            mockUserModel,
            mockJwtService,
            mockMailService,
            mockConfigService,
        );
    });

    it('should generate long-lived token (180d) with tokenVersion for regular users', async () => {
        const tokenResult = await service.generateUserToken(mockUserId, UserRole.USER, 2);

        expect(mockJwtService.sign).toHaveBeenCalledWith(
            { userId: mockUserId, role: UserRole.USER, tokenVersion: 2 },
            { expiresIn: '180d' },
        );
        expect(tokenResult.accessToken).toBe('signed-token-180d-2');
    });

    it('should generate 1-day token (1d) without tokenVersion for admin users', async () => {
        const tokenResult = await service.generateUserToken(mockUserId, UserRole.ADMIN);

        expect(mockJwtService.sign).toHaveBeenCalledWith(
            { userId: mockUserId, role: UserRole.ADMIN },
            { expiresIn: '1d' },
        );
        expect(tokenResult.accessToken).toBe('signed-token-1d-noversion');
    });

    it('should increment tokenVersion in database on logout', async () => {
        mockUserModel.findByIdAndUpdate.mockReturnValue({
            exec: vi.fn().mockResolvedValue({ _id: mockUserId, tokenVersion: 3 }),
        });

        const res = await service.logout(mockUserId.toString(), AppLanguage.AR);

        expect(mockUserModel.findByIdAndUpdate).toHaveBeenCalledWith(
            mockUserId.toString(),
            { $inc: { tokenVersion: 1 } },
        );
        expect(res.message).toBe('تم تسجيل الخروج بنجاح.');
    });

    it('should require 5-minute 2FA OTP on user login and issue 180d token on verifyLoginOtp', async () => {
        const hashedPassword = await bcrypt.hash('StrongPass123!', 4);
        const userDoc: any = {
            _id: mockUserId,
            name: 'Ahmed',
            email: 'ahmed@example.com',
            password: hashedPassword,
            role: UserRole.USER,
            isVerified: true,
            tokenVersion: 0,
            otpFailedAttempts: 0,
            save: vi.fn().mockResolvedValue(undefined),
        };
        mockUserModel.findOne.mockResolvedValue(userDoc);

        const loginRes = await service.login(
            { email: 'ahmed@example.com', password: 'StrongPass123!' },
            AppLanguage.EN,
        );

        expect(loginRes.requiresOtp).toBe(true);
        expect(loginRes.email).toBe('ahmed@example.com');
        expect(userDoc.otp).toMatch(/^\d{4}$/);
        expect(mockMailService.sendOtpEmail).toHaveBeenCalledWith('ahmed@example.com', userDoc.otp, AppLanguage.EN);
        expect(userDoc.otpLastSentAt).toBeInstanceOf(Date);
        const expiryDiff = userDoc.otpExpiresAt.getTime() - userDoc.otpLastSentAt.getTime();
        expect(expiryDiff).toBeGreaterThanOrEqual(OTP_EXPIRY_MS - 1000);
        expect(expiryDiff).toBeLessThanOrEqual(OTP_EXPIRY_MS + 1000);

        const verifyRes = await service.verifyLoginOtp(
            { email: 'ahmed@example.com', otp: userDoc.otp },
            AppLanguage.EN,
        );

        expect(verifyRes.token).toBe('signed-token-180d-0');
        expect(userDoc.otp).toBeUndefined();
        expect(userDoc.otpFailedAttempts).toBe(0);
    });

    it('should block user for 1 hour after 5 failed OTP attempts and auto-unlock after block expires', async () => {
        const userDoc: any = {
            _id: mockUserId,
            name: 'Ahmed',
            email: 'ahmed@example.com',
            role: UserRole.USER,
            isVerified: true,
            otp: '1111',
            otpExpiresAt: new Date(Date.now() + OTP_EXPIRY_MS),
            otpFailedAttempts: 0,
            otpBlockedUntil: undefined,
            save: vi.fn().mockResolvedValue(undefined),
        };
        mockUserModel.findOne.mockResolvedValue(userDoc);

        // First 4 failed attempts throw 400 Bad Request
        for (let i = 1; i <= 4; i++) {
            await expect(
                service.verifyLoginOtp({ email: 'ahmed@example.com', otp: '9999' }, AppLanguage.EN),
            ).rejects.toThrow();
            expect(userDoc.otpFailedAttempts).toBe(i);
            expect(userDoc.otpBlockedUntil).toBeUndefined();
        }

        // 5th failed attempt blocks for 1 hour with 429
        try {
            await service.verifyLoginOtp({ email: 'ahmed@example.com', otp: '9999' }, AppLanguage.EN);
            expect.unreachable('Expected 429 block on 5th failed attempt');
        } catch (err: any) {
            expect(err).toBeInstanceOf(HttpException);
            expect(err.getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
        }
        expect(userDoc.otpBlockedUntil).toBeInstanceOf(Date);
        expect(userDoc.otpBlockedUntil.getTime()).toBeGreaterThan(Date.now() + OTP_BLOCK_DURATION_MS - 5000);

        // While blocked, even valid OTP is rejected with 429
        try {
            await service.verifyLoginOtp({ email: 'ahmed@example.com', otp: '1111' }, AppLanguage.EN);
            expect.unreachable('Expected 429 while blocked');
        } catch (err: any) {
            expect(err).toBeInstanceOf(HttpException);
            expect(err.getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
        }

        // Simulate 1 hour passed -> auto-unlocks and succeeds
        userDoc.otpBlockedUntil = new Date(Date.now() - 1000);
        const unlockedRes = await service.verifyLoginOtp(
            { email: 'ahmed@example.com', otp: '1111' },
            AppLanguage.EN,
        );
        expect(unlockedRes.token).toBe('signed-token-180d-0');
        expect(userDoc.otpFailedAttempts).toBe(0);
        expect(userDoc.otpBlockedUntil).toBeUndefined();
    });

    it('should enforce 2-minute cooldown between OTP resend requests', async () => {
        const userDoc: any = {
            _id: mockUserId,
            email: 'ahmed@example.com',
            role: UserRole.USER,
            isVerified: true,
            otpLastSentAt: new Date(),
            otpFailedAttempts: 0,
            save: vi.fn().mockResolvedValue(undefined),
        };
        mockUserModel.findOne.mockResolvedValue(userDoc);

        try {
            await service.resendLoginOtp({ email: 'ahmed@example.com' }, AppLanguage.EN);
            expect.unreachable('Expected 429 during 2-minute resend cooldown');
        } catch (err: any) {
            expect(err).toBeInstanceOf(HttpException);
            expect(err.getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
        }

        // After 2 minutes pass, resend succeeds
        userDoc.otpLastSentAt = new Date(Date.now() - OTP_RESEND_COOLDOWN_MS - 1000);
        const res = await service.resendLoginOtp({ email: 'ahmed@example.com' }, AppLanguage.EN);
        expect(res.message).toBeDefined();
        expect(userDoc.save).toHaveBeenCalled();
    });

    it('AdminAuthService stores fixed 1111 OTP without sending email on login, resendOtp, forgotPassword, and resendResetOtp', async () => {
        const hashedPassword = await bcrypt.hash('AdminPass123!', 4);
        const adminDoc: any = {
            _id: mockUserId,
            name: 'Al-Wadih',
            email: 'admin@alwadih.org',
            password: hashedPassword,
            role: UserRole.ADMIN,
            isVerified: true,
            otpFailedAttempts: 0,
            save: vi.fn().mockResolvedValue(undefined),
        };
        mockUserModel.findOne.mockResolvedValue(adminDoc);
        mockMailService.sendAdminLoginOtpEmail = vi.fn().mockResolvedValue(undefined);
        mockMailService.sendPasswordResetOtpEmail = vi.fn().mockResolvedValue(undefined);

        const adminService = new AdminAuthService(mockUserModel, mockJwtService, mockMailService);

        await adminService.login({ email: 'admin@alwadih.org', password: 'AdminPass123!' }, AppLanguage.AR);
        expect(adminDoc.otp).toBe('1111');
        expect(mockMailService.sendAdminLoginOtpEmail).not.toHaveBeenCalled();

        adminDoc.otpLastSentAt = new Date(Date.now() - OTP_RESEND_COOLDOWN_MS - 1000);
        await adminService.resendOtp({ email: 'admin@alwadih.org' }, AppLanguage.EN);
        expect(adminDoc.otp).toBe('1111');
        expect(mockMailService.sendAdminLoginOtpEmail).not.toHaveBeenCalled();

        await adminService.forgotPassword({ email: 'admin@alwadih.org' }, AppLanguage.AR);
        expect(adminDoc.resetOtp).toBe('1111');
        expect(mockMailService.sendPasswordResetOtpEmail).not.toHaveBeenCalled();

        adminDoc.otpLastSentAt = new Date(Date.now() - OTP_RESEND_COOLDOWN_MS - 1000);
        await adminService.resendResetOtp({ email: 'admin@alwadih.org' }, AppLanguage.EN);
        expect(adminDoc.resetOtp).toBe('1111');
        expect(mockMailService.sendPasswordResetOtpEmail).not.toHaveBeenCalled();
    });

    describe('Unverified account OTP recovery lifecycle', () => {
        it('supports register -> leave OTP -> login returns 403 ACCOUNT_NOT_VERIFIED -> resend-otp -> verify -> login', async () => {
            let storedUser: any = null;
            mockUserModel.findOne.mockImplementation(async ({ email }: { email: string }) =>
                storedUser && storedUser.email === email ? storedUser : null,
            );
            mockUserModel.create.mockImplementation(async (doc: any) => {
                storedUser = {
                    _id: mockUserId,
                    tokenVersion: 0,
                    otpFailedAttempts: 0,
                    ...doc,
                    save: vi.fn().mockResolvedValue(undefined),
                };
                return storedUser;
            });

            // 1. Register (with mixed-case email)
            const signupRes = await service.signup(
                { name: 'Learner', email: 'Learner@Example.com', password: 'StrongPass123!' },
                AppLanguage.EN,
            );
            expect(signupRes.requiresVerification).toBe(true);
            expect(signupRes.email).toBe('learner@example.com');
            expect(storedUser.isVerified).toBe(false);
            const firstOtp = storedUser.otp;
            expect(firstOtp).toMatch(/^\d{4}$/);
            expect(mockMailService.sendOtpEmail).toHaveBeenCalledTimes(1);

            // 2. Learner leaves OTP screen and tries to log in -> 403 ACCOUNT_NOT_VERIFIED, no OTP auto-sent
            try {
                await service.login(
                    { email: 'learner@example.com', password: 'StrongPass123!' },
                    AppLanguage.EN,
                );
                expect.unreachable('Expected 403 ACCOUNT_NOT_VERIFIED');
            } catch (err: any) {
                expect(err).toBeInstanceOf(ForbiddenException);
                const resp = err.getResponse();
                expect(resp.code).toBe('ACCOUNT_NOT_VERIFIED');
                expect(resp.requiresVerification).toBe(true);
                expect(resp.email).toBe('learner@example.com');
            }
            expect(mockMailService.sendOtpEmail).toHaveBeenCalledTimes(1);

            // 3. Immediate resend within cooldown -> 429 Too Many Requests
            await expect(
                service.resendOtp({ email: 'learner@example.com' }, AppLanguage.EN),
            ).rejects.toMatchObject({ status: HttpStatus.TOO_MANY_REQUESTS });

            // 4. After cooldown -> resend-otp issues fresh OTP & invalidates prior code
            storedUser.otpLastSentAt = new Date(Date.now() - OTP_RESEND_COOLDOWN_MS - 1000);
            const resendRes = await service.resendOtp({ email: 'learner@example.com' }, AppLanguage.EN);
            expect(resendRes.message).toContain('If an unverified account exists');
            expect(mockMailService.sendOtpEmail).toHaveBeenCalledTimes(2);
            const freshOtp = storedUser.otp;
            expect(freshOtp).toMatch(/^\d{4}$/);

            // 5. Verify with current valid OTP completes verification
            const verifyRes = await service.verifyOtp(
                { email: 'learner@example.com', otp: freshOtp },
                AppLanguage.EN,
            );
            expect(verifyRes.message).toBe('Account verified successfully.');
            expect(storedUser.isVerified).toBe(true);
            expect(storedUser.otp).toBeUndefined();

            // 6. Now normal 2FA login succeeds
            const loginRes = await service.login(
                { email: 'learner@example.com', password: 'StrongPass123!' },
                AppLanguage.EN,
            );
            expect(loginRes.requiresOtp).toBe(true);
            expect(mockMailService.sendOtpEmail).toHaveBeenCalledTimes(3);
        });

        it('rejects duplicate registration for verified accounts and returns neutral response on resend-otp without downgrading', async () => {
            const verifiedUser: any = {
                _id: mockUserId,
                name: 'Verified Learner',
                email: 'verified@example.com',
                password: 'hashed-password',
                isVerified: true,
                save: vi.fn().mockResolvedValue(undefined),
            };
            mockUserModel.findOne.mockImplementation(async ({ email }: { email: string }) =>
                email === 'verified@example.com' ? verifiedUser : null,
            );

            // Duplicate signup blocked with 400
            await expect(
                service.signup(
                    { name: 'Attacker', email: 'verified@example.com', password: 'StrongPass123!' },
                    AppLanguage.EN,
                ),
            ).rejects.toThrow(BadRequestException);
            expect(verifiedUser.isVerified).toBe(true);
            expect(verifiedUser.save).not.toHaveBeenCalled();

            // Resend on verified account -> neutral response, no email, no downgrade
            const verifiedResend = await service.resendOtp({ email: 'verified@example.com' }, AppLanguage.EN);
            const unknownResend = await service.resendOtp({ email: 'nobody@example.com' }, AppLanguage.EN);
            expect(verifiedResend).toEqual(unknownResend);
            expect(verifiedUser.isVerified).toBe(true);
            expect(verifiedUser.save).not.toHaveBeenCalled();
            expect(mockMailService.sendOtpEmail).not.toHaveBeenCalled();
        });

        it('rejects expired OTP cleanly and enforces cooldown on repeated signup for unverified accounts', async () => {
            const unverifiedUser: any = {
                _id: mockUserId,
                name: 'Learner',
                email: 'pending@example.com',
                isVerified: false,
                otp: '4321',
                otpExpiresAt: new Date(Date.now() - 10_000),
                otpLastSentAt: new Date(),
                otpFailedAttempts: 0,
                save: vi.fn().mockResolvedValue(undefined),
            };
            mockUserModel.findOne.mockResolvedValue(unverifiedUser);

            // Expired OTP throws 400
            await expect(
                service.verifyOtp({ email: 'pending@example.com', otp: '4321' }, AppLanguage.EN),
            ).rejects.toThrow(BadRequestException);

            // Immediate retry signup during cooldown -> 429
            await expect(
                service.signup(
                    { name: 'Learner', email: 'pending@example.com', password: 'StrongPass123!' },
                    AppLanguage.EN,
                ),
            ).rejects.toMatchObject({ status: HttpStatus.TOO_MANY_REQUESTS });
        });
    });
});
