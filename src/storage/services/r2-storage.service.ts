import {
    BadRequestException,
    Injectable,
    InternalServerErrorException,
    Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { parseBuffer } from 'music-metadata';
import { randomUUID } from 'crypto';
import path from 'node:path';
import { AudioFolder } from '../enums/storage-folder.enum.js';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import { getMessages } from '../../common/i18n/messages.js';

export const MAX_AUDIO_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB max audio file size

const ALLOWED_AUDIO_MIME_TYPES: Record<string, string> = {
    'audio/mpeg': '.mp3',
    'audio/mp3': '.mp3',
    'audio/wav': '.wav',
    'audio/x-wav': '.wav',
    'audio/wave': '.wav',
    'audio/mp4': '.m4a',
    'audio/x-m4a': '.m4a',
    'audio/m4a': '.m4a',
    'audio/aac': '.aac',
    'audio/ogg': '.ogg',
    'audio/webm': '.webm',
};

const ALLOWED_EXTENSIONS = new Set(['.mp3', '.wav', '.m4a', '.ogg', '.aac', '.webm']);

export interface UploadedAudioFile {
    fieldname?: string;
    originalname: string;
    mimetype: string;
    size: number;
    buffer: Buffer;
}

export interface UploadedAudioMetadata {
    url: string;
    name: string;
    duration: number | null;
}

@Injectable()
export class R2StorageService {
    private readonly logger = new Logger(R2StorageService.name);
    private s3Client: S3Client | null = null;

    constructor(private readonly configService: ConfigService) { }

    private getR2Config() {
        const accountId =
            this.configService.get<string>('r2.accountId') ||
            this.configService.get<string>('R2_ACCOUNT_ID');
        const accessKeyId =
            this.configService.get<string>('r2.accessKeyId') ||
            this.configService.get<string>('R2_ACCESS_KEY_ID');
        const secretAccessKey =
            this.configService.get<string>('r2.secretAccessKey') ||
            this.configService.get<string>('R2_SECRET_ACCESS_KEY');
        const bucketName =
            this.configService.get<string>('r2.bucketName') ||
            this.configService.get<string>('R2_BUCKET_NAME');
        const rawPublicUrl =
            this.configService.get<string>('r2.publicUrl') ||
            this.configService.get<string>('R2_PUBLIC_URL');
        const publicUrl = rawPublicUrl?.replace(/\/+$/, '');

        return { accountId, accessKeyId, secretAccessKey, bucketName, publicUrl };
    }

    private getClient(msg: ReturnType<typeof getMessages>) {
        const { accountId, accessKeyId, secretAccessKey, bucketName, publicUrl } = this.getR2Config();
        if (!accountId || !accessKeyId || !secretAccessKey || !bucketName || !publicUrl) {
            throw new InternalServerErrorException(msg.storageNotConfigured);
        }

        if (!this.s3Client) {
            this.s3Client = new S3Client({
                region: 'auto',
                endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
                credentials: {
                    accessKeyId,
                    secretAccessKey,
                },
            });
        }

        return { client: this.s3Client, bucketName, publicUrl };
    }

    /**
     * Validates an uploaded audio file's presence, size (<= 4 MB), and MIME type / extension.
     * Throws BadRequestException on invalid input.
     */
    validateAudioFile(
        file: UploadedAudioFile | undefined,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ): { ext: string; mimeType: string } {
        const msg = getMessages(lang);

        if (!file || !file.buffer || file.size === 0) {
            throw new BadRequestException(msg.audioFileRequired);
        }

        if (file.size > MAX_AUDIO_SIZE_BYTES) {
            throw new BadRequestException(msg.audioFileTooLarge);
        }

        const normalizedMime = file.mimetype?.toLowerCase() ?? '';
        const originalExt = path.extname(file.originalname || '').toLowerCase();
        const ext = ALLOWED_AUDIO_MIME_TYPES[normalizedMime] ?? (ALLOWED_EXTENSIONS.has(originalExt) ? originalExt : '');

        if (!ext) {
            throw new BadRequestException(msg.invalidAudioFileType);
        }

        return { ext, mimeType: normalizedMime || 'audio/mpeg' };
    }

    private async extractAudioDuration(file: UploadedAudioFile, mimeType: string): Promise<number | null> {
        try {
            const metadata = await parseBuffer(file.buffer, { mimeType });
            if (typeof metadata.format.duration === 'number' && Number.isFinite(metadata.format.duration)) {
                return Math.round(metadata.format.duration * 100) / 100;
            }
            return null;
        } catch {
            return null;
        }
    }

    async uploadAudio(
        file: UploadedAudioFile | undefined,
        folder: AudioFolder = AudioFolder.GENERAL,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        const { ext, mimeType } = this.validateAudioFile(file, lang);
        const safeFile = file!;

        const safeFolder = Object.values(AudioFolder).includes(folder) ? folder : AudioFolder.GENERAL;
        const key = `audio/${safeFolder}/${Date.now()}-${randomUUID()}${ext}`;

        const { client, bucketName, publicUrl } = this.getClient(msg);
        const [duration] = await Promise.all([
            this.extractAudioDuration(safeFile, mimeType),
            client.send(
                new PutObjectCommand({
                    Bucket: bucketName,
                    Key: key,
                    Body: safeFile.buffer,
                    ContentType: mimeType,
                    CacheControl: 'public, max-age=31536000, immutable',
                }),
            ),
        ]);

        const audioUrl = `${publicUrl}/${key}`;
        const audio: UploadedAudioMetadata = {
            url: audioUrl,
            name: safeFile.originalname,
            duration,
        };
        this.logger.log(`Uploaded audio to R2: ${key} (${safeFile.size} bytes, duration=${duration ?? 'unknown'}s)`);

        return {
            message: msg.audioUploadedSuccess,
            key,
            audio,
            audioUrl,
            size: safeFile.size,
            mimeType,
            folder: safeFolder,
        };
    }

    async deleteAudio(
        keyOrUrl: { key?: string; audioUrl?: string },
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        const { client, bucketName, publicUrl } = this.getClient(msg);

        let objectKey = keyOrUrl.key?.trim();
        if (!objectKey && keyOrUrl.audioUrl?.trim()) {
            const urlStr = keyOrUrl.audioUrl.trim();
            if (urlStr.startsWith(`${publicUrl}/`)) {
                objectKey = urlStr.slice(publicUrl.length + 1);
            } else {
                try {
                    const parsed = new URL(urlStr);
                    objectKey = parsed.pathname.replace(/^\/+/, '');
                } catch {
                    throw new BadRequestException(msg.invalidAudioKey);
                }
            }
        }

        if (!objectKey) {
            throw new BadRequestException(msg.invalidAudioKey);
        }

        await client.send(
            new DeleteObjectCommand({
                Bucket: bucketName,
                Key: objectKey,
            }),
        );

        this.logger.log(`Deleted audio from R2: ${objectKey}`);

        return {
            message: msg.audioDeletedSuccess,
            key: objectKey,
        };
    }
}
