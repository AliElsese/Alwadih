import { Controller, Get, Header, Headers, Query } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../../auth/decorators/public.decorator.js';
import { AppLanguage, Language } from '../../common/i18n/language.decorator.js';
import {
    ApiErrorResponse,
    ApiLanguageHeader,
    ApiValidationErrorResponse,
} from '../../common/swagger/swagger.decorators.js';
import { GetPrayerTimesQueryDto } from '../dtos/get-prayer-times-query.dto.js';
import { PrayerTimesService } from '../services/prayer-times.service.js';

@ApiTags('Prayer Times')
@ApiLanguageHeader()
@Controller('v1/prayer-times')
export class PrayerTimesController {
    constructor(private readonly prayerTimesService: PrayerTimesService) {}

    @Public()
    @Get()
    @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
    @Header('Vary', 'Accept-Language, X-Latitude, X-Longitude')
    @ApiHeader({
        name: 'X-Latitude',
        required: false,
        description: 'Learner latitude (-90 to 90). Alternative to `lat` query parameter.',
        example: '24.688',
    })
    @ApiHeader({
        name: 'X-Longitude',
        required: false,
        description: 'Learner longitude (-180 to 180). Alternative to `lng` query parameter.',
        example: '46.722',
    })
    @ApiOperation({
        summary: 'Resolve canonical daily prayer times for a location and timezone',
        description:
            'Computes the five daily prayer times (`FAJR`, `DHUHR`, `ASR`, `MAGHRIB`, `ISHA`) using the deterministic `adhan-js` engine for the learner\'s coordinates, IANA timezone (DST-aware), local calendar date, and approved calculation method (default: `EGYPTIAN`). Never falls back silently to Cairo or stale times.',
    })
    @ApiResponse({
        status: 200,
        description: 'Prayer times resolved successfully.',
        schema: {
            example: {
                message: 'Prayer times retrieved successfully.',
                date: '2026-12-30',
                location: { lat: 30.0444, lng: 31.2357 },
                timeZone: 'Africa/Cairo',
                utcOffset: '+02:00',
                source: 'adhan-js',
                method: 'EGYPTIAN',
                madhab: 'SHAFI',
                status: 'AVAILABLE',
                prayers: {
                    FAJR: { localTime: '05:18', iso: '2026-12-30T03:18:00.000Z' },
                    DHUHR: { localTime: '11:58', iso: '2026-12-30T09:58:00.000Z' },
                    ASR: { localTime: '14:47', iso: '2026-12-30T12:47:00.000Z' },
                    MAGHRIB: { localTime: '17:06', iso: '2026-12-30T15:06:00.000Z' },
                    ISHA: { localTime: '18:29', iso: '2026-12-30T16:29:00.000Z' },
                },
            },
        },
    })
    @ApiValidationErrorResponse([
        'lat must be a valid number.',
        'lng must be a valid number.',
        'timeZone is required.',
    ])
    @ApiErrorResponse(
        400,
        'Missing/invalid coordinates, invalid IANA timezone, invalid calendar date, or unsupported method.',
        'Invalid IANA timezone identifier.',
        'Bad Request',
    )
    async getPrayerTimes(
        @Query() query: GetPrayerTimesQueryDto,
        @Headers('x-latitude') headerLat: string | undefined,
        @Headers('x-longitude') headerLng: string | undefined,
        @Language() lang: AppLanguage,
    ) {
        const resolvedQuery = Object.assign(new GetPrayerTimesQueryDto(), query, {
            lat:
                query.lat !== undefined
                    ? query.lat
                    : headerLat !== undefined && headerLat.trim() !== ''
                        ? Number(headerLat)
                        : undefined,
            lng:
                query.lng !== undefined
                    ? query.lng
                    : headerLng !== undefined && headerLng.trim() !== ''
                        ? Number(headerLng)
                        : undefined,
        });
        return this.prayerTimesService.getPrayerTimes(resolvedQuery, lang);
    }
}
