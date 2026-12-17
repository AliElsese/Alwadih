import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { R2StorageService, MAX_AUDIO_SIZE_BYTES } from './r2-storage.service.js';
import { AudioFolder } from '../enums/storage-folder.enum.js';
import { AppLanguage } from '../../common/i18n/language.decorator.js';

describe('R2StorageService', () => {
    let configValues: Record<string, string | undefined>;
    let configServiceMock: any;
    let service: R2StorageService;
    let sendMock: any;

    beforeEach(() => {
        configValues = {
            'r2.accountId': 'test-account-id',
            'r2.accessKeyId': 'test-access-key',
            'r2.secretAccessKey': 'test-secret-key',
            'r2.bucketName': 'alwadih-audio',
            'r2.publicUrl': 'https://media.alwadih.org',
        };
        configServiceMock = {
            get: vi.fn((key: string) => configValues[key]),
        };

        service = new R2StorageService(configServiceMock);
        sendMock = vi.fn().mockResolvedValue({});
        (service as any).s3Client = { send: sendMock };
    });

    it('uploads a valid mp3 audio file to the requested folder and returns its public audioUrl', async () => {
        const res = await service.uploadAudio(
            {
                originalname: 'alef.mp3',
                mimetype: 'audio/mpeg',
                size: 1024,
                buffer: Buffer.from('fake-mp3-data'),
            },
            AudioFolder.LETTERS,
            AppLanguage.EN,
        );

        expect(sendMock).toHaveBeenCalledTimes(1);
        expect(res.key).toMatch(/^audio\/letters\/\d+-[0-9a-f-]+\.mp3$/);
        expect(res.audioUrl).toBe(`https://media.alwadih.org/${res.key}`);
        expect(res.audio).toEqual({
            url: `https://media.alwadih.org/${res.key}`,
            name: 'alef.mp3',
            duration: null,
        });
        expect(res.size).toBe(1024);
        expect(res.folder).toBe(AudioFolder.LETTERS);
    });

    it('rejects missing file, unsupported format, and files over 4 MB', async () => {
        await expect(service.uploadAudio(undefined, AudioFolder.GENERAL, AppLanguage.EN)).rejects.toThrow(
            BadRequestException,
        );

        await expect(
            service.uploadAudio(
                {
                    originalname: 'doc.pdf',
                    mimetype: 'application/pdf',
                    size: 512,
                    buffer: Buffer.from('pdf'),
                },
                AudioFolder.GENERAL,
                AppLanguage.EN,
            ),
        ).rejects.toThrow(BadRequestException);

        await expect(
            service.uploadAudio(
                {
                    originalname: 'huge.mp3',
                    mimetype: 'audio/mpeg',
                    size: MAX_AUDIO_SIZE_BYTES + 1,
                    buffer: Buffer.alloc(10),
                },
                AudioFolder.GENERAL,
                AppLanguage.EN,
            ),
        ).rejects.toThrow(BadRequestException);
    });

    it('throws InternalServerErrorException when R2 config is missing', async () => {
        configValues['r2.accountId'] = undefined;
        await expect(
            service.uploadAudio(
                {
                    originalname: 'alef.mp3',
                    mimetype: 'audio/mpeg',
                    size: 512,
                    buffer: Buffer.from('mp3'),
                },
                AudioFolder.LETTERS,
                AppLanguage.EN,
            ),
        ).rejects.toThrow(InternalServerErrorException);
    });

    it('deletes audio by key or by full public audioUrl', async () => {
        const byKey = await service.deleteAudio({ key: 'audio/letters/test.mp3' }, AppLanguage.EN);
        expect(byKey.key).toBe('audio/letters/test.mp3');

        const byUrl = await service.deleteAudio(
            { audioUrl: 'https://media.alwadih.org/audio/quran/fatiha-1.mp3' },
            AppLanguage.EN,
        );
        expect(byUrl.key).toBe('audio/quran/fatiha-1.mp3');
        expect(sendMock).toHaveBeenCalledTimes(2);
    });
});
