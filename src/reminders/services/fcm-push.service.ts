import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

export interface PushSendPayload {
    tokens: string[];
    title: string;
    body: string;
    data?: Record<string, string>;
}

export interface PushSendResult {
    configured: boolean;
    successCount: number;
    failureCount: number;
    invalidTokens: string[];
}

const INVALID_TOKEN_ERROR_CODES: ReadonlySet<string> = new Set([
    'messaging/invalid-registration-token',
    'messaging/registration-token-not-registered',
]);

@Injectable()
export class FcmPushService {
    private readonly logger = new Logger(FcmPushService.name);
    private initialized = false;
    private configured = false;

    constructor(private readonly configService: ConfigService) {}

    private ensureInitialized(): boolean {
        if (this.initialized) {
            return this.configured;
        }
        this.initialized = true;

        const projectId =
            this.configService.get<string>('firebase.projectId') ||
            process.env.FIREBASE_PROJECT_ID;
        const clientEmail =
            this.configService.get<string>('firebase.clientEmail') ||
            process.env.FIREBASE_CLIENT_EMAIL;
        const privateKey = (
            this.configService.get<string>('firebase.privateKey') ||
            process.env.FIREBASE_PRIVATE_KEY
        )?.replace(/\\n/g, '\n');

        if (!projectId || !clientEmail || !privateKey) {
            this.logger.warn(
                'Firebase Admin credentials are not fully configured; push notifications are disabled.',
            );
            this.configured = false;
            return false;
        }

        try {
            if (getApps().length === 0) {
                initializeApp({
                    credential: cert({
                        projectId,
                        clientEmail,
                        privateKey,
                    }),
                });
            }
            this.configured = true;
            this.logger.log(`Firebase Admin SDK initialized for project "${projectId}".`);
        } catch (error) {
            this.logger.error('Failed to initialize Firebase Admin SDK:', error);
            this.configured = false;
        }

        return this.configured;
    }

    isConfigured(): boolean {
        return this.ensureInitialized();
    }

    /**
     * Sends a multicast FCM push notification to one or more device tokens.
     * Never logs raw push tokens. Returns invalid/unregistered tokens for cleanup.
     */
    async sendToTokens(payload: PushSendPayload): Promise<PushSendResult> {
        const tokens = payload.tokens.filter((t) => typeof t === 'string' && t.trim() !== '');
        if (tokens.length === 0) {
            return { configured: this.isConfigured(), successCount: 0, failureCount: 0, invalidTokens: [] };
        }

        if (!this.ensureInitialized()) {
            return { configured: false, successCount: 0, failureCount: 0, invalidTokens: [] };
        }

        try {
            const response = await getMessaging().sendEachForMulticast({
                tokens,
                notification: {
                    title: payload.title,
                    body: payload.body,
                },
                data: payload.data,
                android: {
                    priority: 'high',
                },
                apns: {
                    payload: {
                        aps: {
                            sound: 'default',
                        },
                    },
                },
            });

            const invalidTokens: string[] = [];
            response.responses.forEach((resp, index) => {
                if (!resp.success && resp.error?.code && INVALID_TOKEN_ERROR_CODES.has(resp.error.code)) {
                    invalidTokens.push(tokens[index]);
                }
            });

            return {
                configured: true,
                successCount: response.successCount,
                failureCount: response.failureCount,
                invalidTokens,
            };
        } catch (error) {
            this.logger.error('FCM multicast send failed:', error);
            return {
                configured: true,
                successCount: 0,
                failureCount: tokens.length,
                invalidTokens: [],
            };
        }
    }
}
