import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { Types } from 'mongoose';
import { ProfileService } from './profile.service.js';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import { MAX_IMAGE_SIZE_BYTES, R2StorageService } from '../../storage/services/r2-storage.service.js';

describe('ProfileService (Avatar Upload)', () => {
    let service: ProfileService;
    let mockUserModel: any;
    let mockR2StorageService: any;

    const userId = new Types.ObjectId().toString();
    const oldAvatarUrl = `https://media.alwadih.org/avatars/${userId}/old.jpg`;
    const newAvatarUrl = `https://media.alwadih.org/avatars/${userId}/new.heic`;

    const sampleHeicFile = {
        originalname: 'photo.heic',
        mimetype: 'image/heic',
        size: 1024,
        buffer: Buffer.from('fake-heic-bytes'),
    };

    beforeEach(() => {
        mockUserModel = {
            findById: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue({ _id: new Types.ObjectId(userId), avatar: oldAvatarUrl }),
                    }),
                }),
            }),
            findOne: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(null),
                    }),
                }),
            }),
            findByIdAndUpdate: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue({
                            _id: new Types.ObjectId(userId),
                            name: 'Ahmed Ali',
                            email: 'ahmed@example.com',
                            avatar: newAvatarUrl,
                            timezone: 'Africa/Cairo',
                            createdAt: new Date('2026-12-01T00:00:00Z'),
                            updatedAt: new Date('2026-12-30T00:00:00Z'),
                        }),
                    }),
                }),
            }),
        };

        mockR2StorageService = {
            uploadAvatarImage: vi.fn().mockResolvedValue({
                key: `avatars/${userId}/new.heic`,
                url: newAvatarUrl,
                size: 1024,
                mimeType: 'image/heic',
            }),
            deleteManagedUrlIfOwned: vi.fn().mockResolvedValue(undefined),
        };

        service = new ProfileService(mockUserModel, mockR2StorageService);
    });

    it('should upload avatar (including iOS HEIC), save it, and clean up previous R2 avatar', async () => {
        const res = await service.updateProfile(
            userId,
            { name: 'Ahmed Ali' },
            AppLanguage.EN,
            sampleHeicFile,
        );

        expect(mockR2StorageService.uploadAvatarImage).toHaveBeenCalledWith(sampleHeicFile, userId, AppLanguage.EN);
        expect(res.profile.avatar).toBe(newAvatarUrl);
        expect(mockR2StorageService.deleteManagedUrlIfOwned).toHaveBeenCalledWith(oldAvatarUrl);
    });

    it('should reject duplicate email BEFORE uploading avatar to R2', async () => {
        mockUserModel.findOne.mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue({ _id: new Types.ObjectId() }),
                }),
            }),
        });

        await expect(
            service.updateProfile(userId, { email: 'taken@example.com' }, AppLanguage.EN, sampleHeicFile),
        ).rejects.toThrow(BadRequestException);

        expect(mockR2StorageService.uploadAvatarImage).not.toHaveBeenCalled();
    });

    it('should roll back newly uploaded R2 avatar if DB update fails', async () => {
        mockUserModel.findByIdAndUpdate.mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockRejectedValue(new Error('DB write error')),
                }),
            }),
        });

        await expect(
            service.updateProfile(userId, {}, AppLanguage.EN, sampleHeicFile),
        ).rejects.toThrow('DB write error');

        expect(mockR2StorageService.deleteManagedUrlIfOwned).toHaveBeenCalledWith(newAvatarUrl);
    });

    it('should validate allowed image formats (including HEIC/HEIF) and 4 MB max size in R2StorageService', () => {
        const r2 = new R2StorageService({ get: vi.fn() } as any);

        expect(r2.validateImageFile(sampleHeicFile, AppLanguage.EN)).toEqual({
            ext: '.heic',
            mimeType: 'image/heic',
        });

        expect(() =>
            r2.validateImageFile(
                { originalname: 'doc.pdf', mimetype: 'application/pdf', size: 100, buffer: Buffer.from('x') },
                AppLanguage.AR,
            ),
        ).toThrow(BadRequestException);

        expect(() =>
            r2.validateImageFile(
                {
                    originalname: 'huge.png',
                    mimetype: 'image/png',
                    size: MAX_IMAGE_SIZE_BYTES + 1,
                    buffer: Buffer.from('x'),
                },
                AppLanguage.EN,
            ),
        ).toThrow(BadRequestException);
    });
});
