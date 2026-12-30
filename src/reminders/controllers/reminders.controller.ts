import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    Put,
    Req,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AppLanguage, Language } from '../../common/i18n/language.decorator.js';
import {
    ApiErrorResponse,
    ApiLanguageHeader,
    ApiUserAuth,
    ApiValidationErrorResponse,
} from '../../common/swagger/swagger.decorators.js';
import { CreateReminderDto } from '../dtos/create-reminder.dto.js';
import { UpdateReminderDto } from '../dtos/update-reminder.dto.js';
import { SyncRemindersDto } from '../dtos/sync-reminders.dto.js';
import { UpsertDeviceTokenDto } from '../dtos/upsert-device-token.dto.js';
import { RemindersService } from '../services/reminders.service.js';

interface AuthenticatedRequest extends Request {
    userId?: string;
    user?: { userId?: string };
}

@ApiTags('Reminders')
@ApiLanguageHeader()
@ApiUserAuth()
@Controller('v1/me')
export class RemindersController {
    constructor(private readonly remindersService: RemindersService) {}

    private extractUserId(req: AuthenticatedRequest): string {
        return req.userId || req.user?.userId || '';
    }

    @Get('reminders')
    @ApiOperation({
        summary: 'Get all reading reminders for the current learner',
        description:
            'Returns the learner\'s independent reminders (mixing `PRAYER` and `CUSTOM` modes) along with each reminder\'s `nextFireAt`, truthful `scheduleStatus`, and overall device notification `delivery` summary.',
    })
    @ApiResponse({
        status: 200,
        description: 'Reminders retrieved successfully.',
        schema: {
            example: {
                message: 'Reminders retrieved successfully.',
                count: 2,
                delivery: {
                    hasActiveDevice: true,
                    hasPushToken: true,
                    hasGrantedPermission: true,
                    activeDevicesCount: 1,
                    permissionState: 'GRANTED',
                },
                reminders: [
                    {
                        id: '674123abc456def789012355',
                        mode: 'PRAYER',
                        enabled: true,
                        timeZone: 'Africa/Cairo',
                        prayer: 'FAJR',
                        offsetMinutes: 10,
                        location: { label: 'القاهرة، مصر', lat: 30.0444, lng: 31.2357 },
                        calculationMethod: 'EGYPTIAN',
                        madhab: 'SHAFI',
                        nextFireAt: '2026-12-31T03:28:00.000Z',
                        lastFiredAt: null,
                        scheduleStatus: 'SCHEDULED',
                        lastScheduleError: null,
                        updatedAt: '2026-12-30T01:40:00.000Z',
                    },
                    {
                        id: '674123abc456def789012356',
                        mode: 'CUSTOM',
                        enabled: true,
                        timeZone: 'Africa/Cairo',
                        time: '21:30',
                        recurrence: 'DAILY',
                        name: 'ورد المساء',
                        nextFireAt: '2026-12-30T19:30:00.000Z',
                        lastFiredAt: null,
                        scheduleStatus: 'SCHEDULED',
                        lastScheduleError: null,
                        updatedAt: '2026-12-30T01:40:00.000Z',
                    },
                ],
            },
        },
    })
    async getMyReminders(
        @Req() req: AuthenticatedRequest,
        @Language() lang: AppLanguage,
    ) {
        return this.remindersService.getMyReminders(this.extractUserId(req), lang);
    }

    @Post('reminders')
    @ApiOperation({
        summary: 'Create a new reading reminder (PRAYER or CUSTOM)',
        description:
            'Creates an independent reminder for the authenticated learner. Validates mode-specific fields strictly (no contradictory fields) and computes `nextFireAt` using KAN-158 for `PRAYER` mode or DST-aware local time for `CUSTOM` mode.',
    })
    @ApiResponse({ status: 201, description: 'Reminder created successfully.' })
    @ApiValidationErrorResponse(['mode must be PRAYER or CUSTOM.', 'timeZone is required.'])
    async createReminder(
        @Req() req: AuthenticatedRequest,
        @Body() dto: CreateReminderDto,
        @Language() lang: AppLanguage,
    ) {
        return this.remindersService.createReminder(this.extractUserId(req), dto, lang);
    }

    @Put('reminders')
    @ApiOperation({
        summary: 'Save changes — sync entire reminder list',
        description:
            'Atomically updates existing reminders matching `id`, creates new reminders without `id`, and deletes omitted reminders. Rejects silent mode conversions and recalculates all delivery schedules.',
    })
    @ApiResponse({ status: 200, description: 'Reminders saved successfully.' })
    @ApiValidationErrorResponse(['reminders must be an array.'])
    @ApiErrorResponse(404, 'Referenced reminder ID not found.', 'Reminder not found.', 'Not Found')
    async syncReminders(
        @Req() req: AuthenticatedRequest,
        @Body() dto: SyncRemindersDto,
        @Language() lang: AppLanguage,
    ) {
        return this.remindersService.syncReminders(this.extractUserId(req), dto, lang);
    }

    @Patch('reminders/:id')
    @ApiOperation({
        summary: 'Update or enable/disable a single reminder',
        description:
            'Partially updates a reminder owned by the current learner and recalculates `nextFireAt` when location, timezone, prayer, offset, or custom time changes. Rejects converting one mode into another.',
    })
    @ApiParam({ name: 'id', description: 'Reminder MongoDB ObjectId', example: '674123abc456def789012355' })
    @ApiResponse({ status: 200, description: 'Reminder updated successfully.' })
    @ApiErrorResponse(400, 'Invalid reminder ID, contradictory fields, or attempted mode conversion.', 'Cannot change reminder mode.', 'Bad Request')
    @ApiErrorResponse(404, 'Reminder not found.', 'Reminder not found.', 'Not Found')
    async updateReminder(
        @Req() req: AuthenticatedRequest,
        @Param('id') id: string,
        @Body() dto: UpdateReminderDto,
        @Language() lang: AppLanguage,
    ) {
        return this.remindersService.updateReminder(this.extractUserId(req), id, dto, lang);
    }

    @Delete('reminders/:id')
    @ApiOperation({
        summary: 'Delete a reading reminder',
        description: 'Deletes a reminder owned by the current learner and cancels its scheduled delivery immediately.',
    })
    @ApiParam({ name: 'id', description: 'Reminder MongoDB ObjectId', example: '674123abc456def789012355' })
    @ApiResponse({ status: 200, description: 'Reminder deleted successfully.' })
    @ApiErrorResponse(400, 'Invalid reminder ID.', 'Invalid reminder ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Reminder not found.', 'Reminder not found.', 'Not Found')
    async deleteReminder(
        @Req() req: AuthenticatedRequest,
        @Param('id') id: string,
        @Language() lang: AppLanguage,
    ) {
        return this.remindersService.deleteReminder(this.extractUserId(req), id, lang);
    }

    @Put('devices/push-token')
    @ApiOperation({
        summary: 'Register or update device FCM push token and notification permission state',
        description:
            'Stores the learner\'s device push token and OS notification permission (`GRANTED`, `DENIED`, `DEFERRED`, `UNKNOWN`). Denied or deferred permission preserves all saved reminders and reports `PERMISSION_REQUIRED` truthfully.',
    })
    @ApiResponse({ status: 200, description: 'Device push token and permission state updated.' })
    @ApiValidationErrorResponse(['deviceId is required.', 'platform must be one of: ios, android, web.'])
    async upsertDeviceToken(
        @Req() req: AuthenticatedRequest,
        @Body() dto: UpsertDeviceTokenDto,
        @Language() lang: AppLanguage,
    ) {
        return this.remindersService.upsertDeviceToken(this.extractUserId(req), dto, lang);
    }

    @Delete('devices/:deviceId')
    @ApiOperation({
        summary: 'Deactivate a device push token (e.g. on device logout)',
        description: 'Deactivates push delivery for the specified device without erasing saved reminders.',
    })
    @ApiParam({ name: 'deviceId', description: 'Client device identifier', example: 'ios-device-uuid-001' })
    @ApiResponse({ status: 200, description: 'Device deactivated successfully.' })
    async deactivateDevice(
        @Req() req: AuthenticatedRequest,
        @Param('deviceId') deviceId: string,
        @Language() lang: AppLanguage,
    ) {
        return this.remindersService.deactivateDevice(this.extractUserId(req), deviceId, lang);
    }
}
