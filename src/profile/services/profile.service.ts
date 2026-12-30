import { BadRequestException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User } from '../../auth/schemas/user.schema.js';
import { Model } from 'mongoose';
import { UpdateProfileDto } from '../dtos/update-profile.dto.js';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import { getMessages } from '../../common/i18n/messages.js';
import { R2StorageService, type UploadedAudioFile } from '../../storage/services/r2-storage.service.js';

@Injectable()
export class ProfileService {
    constructor(
        @InjectModel(User.name) private UserModel: Model<User>,
        @Optional() private readonly r2StorageService?: R2StorageService,
    ) { }

    async getProfile(
        userId: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);

        const user = await this.UserModel.findById(userId)
            .select('name email avatar timezone createdAt updatedAt')
            .lean()
            .exec();
        if (!user) {
            throw new NotFoundException(msg.accountNotFound);
        }

        return {
            message: msg.profileRetrievedSuccess,
            profile: this.formatProfile(user),
        };
    }

    async updateProfile(
        userId: string,
        updateProfileDto: UpdateProfileDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
        avatarFile?: UploadedAudioFile,
    ) {
        const msg = getMessages(lang);

        const existingUser = await this.UserModel.findById(userId)
            .select('avatar')
            .lean()
            .exec();
        if (!existingUser) {
            throw new NotFoundException(msg.accountNotFound);
        }

        const updateData: Partial<{ name: string; email: string; timezone: string; avatar: string }> = {};

        if (updateProfileDto.name !== undefined) {
            updateData.name = updateProfileDto.name.trim();
        }

        if (updateProfileDto.timezone !== undefined) {
            updateData.timezone = updateProfileDto.timezone.trim();
        }

        if (updateProfileDto.email !== undefined) {
            const normalizedEmail = updateProfileDto.email.toLowerCase().trim();

            const existingEmailUser = await this.UserModel.findOne({
                email: normalizedEmail,
                _id: { $ne: userId },
            })
                .select('_id')
                .lean()
                .exec();

            if (existingEmailUser) {
                throw new BadRequestException(msg.accountAlreadyExists);
            }

            updateData.email = normalizedEmail;
        }

        let uploadedAvatarUrl: string | null = null;
        if (avatarFile) {
            if (!this.r2StorageService) {
                throw new BadRequestException(msg.storageNotConfigured);
            }
            const uploaded = await this.r2StorageService.uploadAvatarImage(avatarFile, userId, lang);
            uploadedAvatarUrl = uploaded.url;
            updateData.avatar = uploadedAvatarUrl;
        }

        try {
            const updatedUser = await this.UserModel.findByIdAndUpdate(
                userId,
                { $set: updateData },
                { new: true },
            )
                .select('name email avatar timezone createdAt updatedAt')
                .lean()
                .exec();

            if (!updatedUser) {
                if (uploadedAvatarUrl && this.r2StorageService) {
                    await this.r2StorageService.deleteManagedUrlIfOwned(uploadedAvatarUrl);
                }
                throw new NotFoundException(msg.accountNotFound);
            }

            // Clean up previous R2-managed avatar if replaced (best-effort; external OAuth URLs are ignored)
            if (
                uploadedAvatarUrl &&
                this.r2StorageService &&
                existingUser.avatar &&
                existingUser.avatar !== uploadedAvatarUrl
            ) {
                void this.r2StorageService.deleteManagedUrlIfOwned(existingUser.avatar);
            }

            return {
                message: msg.profileUpdatedSuccess,
                profile: this.formatProfile(updatedUser),
            };
        } catch (error) {
            if (uploadedAvatarUrl && this.r2StorageService) {
                await this.r2StorageService.deleteManagedUrlIfOwned(uploadedAvatarUrl);
            }
            throw error;
        }
    }

    private formatProfile(user: User) {
        return {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            avatar: user.avatar ?? null,
            timezone: user.timezone ?? null,
            createdAt: (user as any).createdAt,
            updatedAt: (user as any).updatedAt,
        };
    }
}
