import { Body, Controller, Get, Headers, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JourneyService } from '../services/journey.service.js';
import { GetJourneyQueryDto } from '../dtos/get-journey-query.dto.js';
import { CompleteDayDto } from '../dtos/complete-day.dto.js';
import { AppLanguage, Language } from '../../common/i18n/language.decorator.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { UserRole } from '../../auth/enums/auth.enum.js';
import { RolesGuard } from '../../auth/guards/roles.guard.js';
import {
    ApiErrorResponse,
    ApiLanguageHeader,
    ApiUserAuth,
    ApiValidationErrorResponse,
} from '../../common/swagger/swagger.decorators.js';

@ApiTags('User Learning Journey')
@ApiLanguageHeader()
@ApiUserAuth()
@Roles(UserRole.USER)
@UseGuards(RolesGuard)
@Controller('journey')
export class JourneyController {
    constructor(private readonly journeyService: JourneyService) { }

    @Get()
    @ApiOperation({
        summary: 'Get user learning journey (and update daily app-open streak)',
        description:
            'Retrieves curriculum parts, published units (`isPublished: true` only), and lessons with completion/unlock status (`COMPLETED`, `CURRENT`, `LOCKED`). Part 1 and Part 2 are unlocked from the start (learners can enter Part 2 without completing Part 1), while Part 3+ unlocks only after Part 2 is completed. Also records daily app-open activity (once per local calendar day in the learner saved IANA timezone) to update `currentStreak` and `longestStreak`.',
    })
    @ApiHeader({
        name: 'x-timezone',
        required: false,
        description: 'Optional device IANA timezone used only to initialize the learner account timezone if not yet saved.',
        example: 'Africa/Cairo',
    })
    @ApiResponse({
        status: 200,
        description: 'Learning journey retrieved successfully.',
        schema: {
            example: {
                message: 'Learning journey retrieved successfully.',
                parts: [
                    {
                        id: '674123abc456def789012345',
                        partNameAr: 'الجزء الأول',
                        partNameEn: 'Part 1',
                        color: 'RED',
                        order: 1,
                        isAvailable: true,
                        isCompleted: false,
                        certificateEligible: false,
                        totalUnitsCount: 3,
                        completedUnitsCount: 0,
                        totalLessonsCount: 9,
                        completedLessonsCount: 0,
                        progressPercentage: 0,
                        units: [
                            {
                                id: '674123abc456def789012346',
                                nameAr: 'مخارج الحروف',
                                nameEn: 'Articulation Points',
                                labelAr: 'الجزء الأول - 3 دروس',
                                labelEn: 'Part 1 - 3 lessons',
                                order: 1,
                                isCompleted: false,
                                lessonsCount: 3,
                                completedLessonsCount: 0,
                                lessons: [
                                    {
                                        id: '674123abc456def789012347',
                                        nameAr: 'الدرس الأول',
                                        nameEn: 'Lesson 1',
                                        days: 3,
                                        order: 1,
                                        status: 'CURRENT',
                                    },
                                ],
                            },
                        ],
                    },
                ],
                metrics: {
                    totalPoints: 20,
                    completedDaysCount: 2,
                    completedLessonsCount: 0,
                    completedPartsCount: 0,
                    currentStreak: 2,
                    longestStreak: 2,
                    lastActiveLocalDate: '2026-12-27',
                    lastCompletedLocalDate: '2026-12-27',
                    timezone: 'Africa/Cairo',
                },
                certificates: {
                    part1Eligible: false,
                    part2Eligible: false,
                    part3Eligible: false,
                    parts: [
                        {
                            partId: '674123abc456def789012345',
                            order: 1,
                            partNameAr: 'الجزء الأول',
                            partNameEn: 'Part 1',
                            isCompleted: false,
                            certificateEligible: false,
                        },
                    ],
                },
            },
        },
    })
    @ApiValidationErrorResponse(['onlyAvailable must be a boolean string'])
    async getLearningJourney(
        @Req() req: any,
        @Query() query: GetJourneyQueryDto,
        @Language() lang: AppLanguage,
        @Headers('x-timezone') headerTimezone?: string,
    ) {
        return this.journeyService.getLearningJourney(req.user.userId, query, lang, headerTimezone);
    }

    @Get('progress')
    @ApiOperation({
        summary: 'Get authoritative learner progress summary',
        description:
            'Returns server-authoritative points, consecutive-day streak (using saved IANA account timezone), completed day/lesson/part counts, certificate eligibility, Part 2/Part 3 unlock state (Part 1 & Part 2 open from the start; Part 3 unlocks after Part 2 completes), and next eligible action.',
    })
    @ApiHeader({
        name: 'x-timezone',
        required: false,
        description: 'Optional device IANA timezone used only to initialize the learner account timezone if not yet saved.',
        example: 'Africa/Cairo',
    })
    @ApiResponse({
        status: 200,
        description: 'Learner progress summary retrieved successfully.',
        schema: {
            example: {
                message: 'Learner progress summary retrieved successfully.',
                metrics: {
                    totalPoints: 30,
                    completedDaysCount: 3,
                    completedLessonsCount: 1,
                    completedPartsCount: 0,
                    currentStreak: 3,
                    longestStreak: 3,
                    lastCompletedLocalDate: '2026-12-27',
                    timezone: 'Africa/Cairo',
                },
                part2Unlocked: true,
                part3Unlocked: false,
                certificates: {
                    part1Eligible: false,
                    part2Eligible: false,
                    part3Eligible: false,
                    parts: [
                        {
                            partId: '674123abc456def789012345',
                            order: 1,
                            partNameAr: 'الجزء الأول',
                            partNameEn: 'Part 1',
                            isCompleted: false,
                            certificateEligible: false,
                        },
                    ],
                },
                nextAction: {
                    type: 'NEXT_DAY',
                    partId: '674123abc456def789012345',
                    unitId: '674123abc456def789012346',
                    lessonId: '674123abc456def789012347',
                    dayId: '674123abc456def789012348',
                },
            },
        },
    })
    async getProgressSummary(
        @Req() req: any,
        @Language() lang: AppLanguage,
        @Headers('x-timezone') headerTimezone?: string,
    ) {
        return this.journeyService.getProgressSummary(req.user.userId, lang, headerTimezone);
    }

    @Get('lessons/:lessonId/days')
    @ApiOperation({
        summary: 'Get days for a lesson',
        description: 'Returns all study days inside a lesson along with each day status (`CURRENT`, `COMPLETED`, or `LOCKED`).',
    })
    @ApiParam({ name: 'lessonId', description: 'Lesson MongoDB ObjectId', example: '674123abc456def789012347' })
    @ApiResponse({
        status: 200,
        description: 'Lesson days retrieved successfully.',
        schema: {
            example: {
                message: 'Lesson days retrieved successfully.',
                lesson: {
                    id: '674123abc456def789012347',
                    nameAr: 'الدرس الأول',
                    nameEn: 'Lesson 1',
                    days: 2,
                    totalExpectedTime: 30,
                    order: 1,
                    status: 'CURRENT',
                },
                days: [
                    {
                        id: '674123abc456def789012348',
                        nameAr: 'اليوم الأول',
                        nameEn: 'Day 1',
                        headerTextAr: 'رأس 1',
                        headerTextEn: 'Header 1',
                        purposeAr: 'إتقان نطق حروف الحلق',
                        purposeEn: 'Learn throat letters',
                        fromPage: 1,
                        toPage: 3,
                        pattern: 'PATTERN_1',
                        expectedTime: 15,
                        order: 1,
                        status: 'CURRENT',
                    },
                ],
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid lesson ID.', 'Invalid lesson ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Lesson not found.', 'Lesson not found.', 'Not Found')
    async getLessonDays(
        @Param('lessonId') lessonId: string,
        @Req() req: any,
        @Language() lang: AppLanguage,
    ) {
        return this.journeyService.getLessonDays(req.user.userId, lessonId, lang);
    }

    @Get('lessons/:lessonId')
    @ApiOperation({
        summary: 'Get days for a lesson (alias)',
        description: 'Alias for `GET /journey/lessons/:lessonId/days`.',
    })
    @ApiParam({ name: 'lessonId', description: 'Lesson MongoDB ObjectId', example: '674123abc456def789012347' })
    @ApiResponse({
        status: 200,
        description: 'Lesson days retrieved successfully.',
    })
    @ApiErrorResponse(400, 'Invalid lesson ID.', 'Invalid lesson ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Lesson not found.', 'Lesson not found.', 'Not Found')
    async getLessonDaysAlias(
        @Param('lessonId') lessonId: string,
        @Req() req: any,
        @Language() lang: AppLanguage,
    ) {
        return this.journeyService.getLessonDays(req.user.userId, lessonId, lang);
    }

    @Get('days/:dayId')
    @ApiOperation({
        summary: 'Get day details, phases, and steps',
        description: 'Returns day details, status (`CURRENT`, `COMPLETED`, `LOCKED`), formatted phases with Arabic/English descriptions, and the day interactive steps (empty when `LOCKED`).',
    })
    @ApiParam({ name: 'dayId', description: 'Day MongoDB ObjectId', example: '674123abc456def789012348' })
    @ApiResponse({
        status: 200,
        description: 'Day details and steps retrieved successfully.',
        schema: {
            example: {
                message: 'Day retrieved successfully.',
                day: {
                    id: '674123abc456def789012348',
                    nameAr: 'النمط ١: قاعدة الكسر',
                    nameEn: 'Pattern 1: Kasrah Rule',
                    headerTextAr: 'بِ',
                    headerTextEn: 'Bi',
                    hintAr: 'الكسرة بتقول "شد أسنانك تحت" !',
                    hintEn: 'Kasrah says: pull your teeth down!',
                    purposeAr: 'تدريب على تهجي الكلمات',
                    purposeEn: 'Word spelling training',
                    expectedTime: 15,
                    status: 'CURRENT',
                    phases: [
                        {
                            type: 'LEARNING',
                            descriptionAr: 'تعرف على القاعدة الجديدة',
                            descriptionEn: 'Learn the new rule',
                        },
                        {
                            type: 'EXAMPLES',
                            descriptionAr: 'استمع للنطق الصحيح وكرّره',
                            descriptionEn: 'Listen to correct pronunciation and repeat',
                        },
                        {
                            type: 'TRAINING',
                            descriptionAr: 'تفاعل مع الحروف والحركات',
                            descriptionEn: 'Interact with letters and vowels',
                        },
                    ],
                },
                steps: {
                    message: 'Day steps retrieved successfully.',
                    partNameAr: 'الجزء الأول',
                    partNameEn: 'Part 1',
                    lessonNameAr: 'قاعدة الكسر',
                    lessonNameEn: 'Kasrah Rule',
                    steps: [
                        {
                            id: '674123abc456def789012350',
                            phaseType: 'LEARNING',
                            layoutType: 'BLOCKS',
                            order: 1,
                            data: {
                                blocks: [
                                    {
                                        layoutType: 'BANNER',
                                        data: {
                                            descriptionAr: 'قاعدة الكسر - الحروف الهجائية بحركة الكسر',
                                            descriptionEn: 'Kasrah Rule - Arabic Alphabet with Kasrah',
                                            type: 'letters_grid',
                                        },
                                    },
                                    {
                                        layoutType: 'GRID-5',
                                        data: {
                                            title: 'قاعدة الكسر',
                                            items: [
                                                {
                                                    text: 'إِ',
                                                    audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3',
                                                },
                                                {
                                                    text: 'بِ',
                                                    audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3',
                                                },
                                            ],
                                        },
                                    },
                                ],
                            },
                        },
                    ],
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid day ID.', 'Invalid day ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Day not found.', 'Day not found.', 'Not Found')
    async getDayDetails(
        @Param('dayId') dayId: string,
        @Req() req: any,
        @Language() lang: AppLanguage,
    ) {
        return this.journeyService.getDayDetails(req.user.userId, dayId, lang);
    }

    @Get('days/:dayId/steps')
    @ApiOperation({
        summary: 'Get all interactive steps for a day',
        description: 'Returns all layout-typed steps across all phases of an unlocked (`CURRENT` or `COMPLETED`) day.',
    })
    @ApiParam({ name: 'dayId', description: 'Day MongoDB ObjectId', example: '674123abc456def789012348' })
    @ApiResponse({
        status: 200,
        description: 'Day steps retrieved successfully.',
        schema: {
            example: {
                message: 'Day steps retrieved successfully.',
                partNameAr: 'الجزء الأول',
                partNameEn: 'Part 1',
                lessonNameAr: 'الدرس الأول',
                lessonNameEn: 'Lesson 1',
                steps: [
                    {
                        id: '674123abc456def789012350',
                        phaseId: '674123abc456def789012349',
                        phaseType: 'LEARNING',
                        order: 1,
                        banner: {
                            descriptionAr: 'استمع للحروف',
                            descriptionEn: 'Listen to the letters',
                            type: 'letter-recognition',
                        },
                        layoutType: 'GRID-4',
                        data: {
                            items: [{ text: 'ء', audioUrl: 'https://cdn.alwadih.com/audio/letters/hamza.mp3' }],
                        },
                    },
                ],
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid day ID.', 'Invalid day ID.', 'Bad Request')
    @ApiErrorResponse(403, 'Day is currently LOCKED for the user.', 'This day is locked.', 'Forbidden')
    @ApiErrorResponse(404, 'Day not found.', 'Day not found.', 'Not Found')
    async getDaySteps(
        @Param('dayId') dayId: string,
        @Req() req: any,
        @Language() lang: AppLanguage,
    ) {
        return this.journeyService.getDaySteps(req.user.userId, dayId, lang);
    }

    @Post('complete-day/:dayId')
    @ApiOperation({
        summary: 'Mark a day as completed (day_completed event)',
        description:
            'Records Day completion once all Day content is complete. Awards fixed 10 points once per Day (idempotent), distinguishes Day vs Lesson vs Part completion, unlocks Part 3 only after all of Part 2 is complete (Part 1 and Part 2 are unlocked from the start), and returns certificate eligibility, current metrics, and nextAction.',
    })
    @ApiParam({ name: 'dayId', description: 'Day MongoDB ObjectId', example: '674123abc456def789012348' })
    @ApiHeader({
        name: 'x-timezone',
        required: false,
        description: 'Optional device IANA timezone used only to initialize the account timezone if not already saved.',
        example: 'Africa/Cairo',
    })
    @ApiResponse({
        status: 201,
        description: 'Day progress updated successfully; returns updated lesson days state, completion breakdown, metrics, certificates, and nextAction.',
        schema: {
            example: {
                message: 'Day progress updated successfully.',
                lesson: {
                    id: '674123abc456def789012347',
                    nameAr: 'الدرس الأول',
                    nameEn: 'Lesson 1',
                    days: 2,
                    totalExpectedTime: 30,
                    order: 1,
                    status: 'CURRENT',
                },
                days: [
                    {
                        id: '674123abc456def789012348',
                        nameAr: 'اليوم الأول',
                        nameEn: 'Day 1',
                        order: 1,
                        status: 'COMPLETED',
                    },
                ],
                completion: {
                    event: 'day_completed',
                    alreadyCompleted: false,
                    dayCompleted: true,
                    lessonCompleted: false,
                    lessonNewlyCompleted: false,
                    unitCompleted: false,
                    unitNewlyCompleted: false,
                    partCompleted: false,
                    partNewlyCompleted: false,
                    unlockedPart: null,
                    part2Unlocked: true,
                    part3Unlocked: false,
                    pointsAwarded: 10,
                    fixedDayPoints: 10,
                    completedDayId: '674123abc456def789012348',
                    completedLessonId: null,
                    completedPartId: null,
                },
                metrics: {
                    totalPoints: 10,
                    completedDaysCount: 1,
                    completedLessonsCount: 0,
                    completedPartsCount: 0,
                    currentStreak: 1,
                    longestStreak: 1,
                    lastCompletedLocalDate: '2026-12-27',
                    timezone: 'Africa/Cairo',
                },
                certificates: {
                    part1Eligible: false,
                    part2Eligible: false,
                    part3Eligible: false,
                    parts: [
                        {
                            partId: '674123abc456def789012345',
                            order: 1,
                            partNameAr: 'الجزء الأول',
                            partNameEn: 'Part 1',
                            isCompleted: false,
                            certificateEligible: false,
                        },
                    ],
                },
                nextAction: {
                    type: 'NEXT_DAY',
                    partId: '674123abc456def789012345',
                    unitId: '674123abc456def789012346',
                    lessonId: '674123abc456def789012347',
                    dayId: '674123abc456def789012349',
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid day ID or invalid timezone.', 'Invalid day ID.', 'Bad Request')
    @ApiErrorResponse(403, 'Day is currently LOCKED for the user.', 'This day is locked and cannot be accessed yet.', 'Forbidden')
    @ApiErrorResponse(404, 'Day not found.', 'Day not found.', 'Not Found')
    async completeDay(
        @Param('dayId') dayId: string,
        @Req() req: any,
        @Language() lang: AppLanguage,
        @Body() body?: CompleteDayDto,
        @Headers('x-timezone') headerTimezone?: string,
    ) {
        return this.journeyService.completeDay(
            req.user.userId,
            dayId,
            lang,
            body?.timezone ?? headerTimezone,
        );
    }

    @Post('complete-lesson/:lessonId')
    @ApiOperation({
        summary: 'Mark a lesson as completed',
        description: 'Marks a lesson as completed and advances the user journey pointer to the next incomplete lesson/published unit/part.',
    })
    @ApiParam({ name: 'lessonId', description: 'Lesson MongoDB ObjectId', example: '674123abc456def789012347' })
    @ApiResponse({
        status: 201,
        description: 'Lesson completed and progress updated.',
    })
    @ApiErrorResponse(400, 'Invalid lesson ID.', 'Invalid lesson ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Lesson not found.', 'Lesson not found.', 'Not Found')
    async completeLesson(
        @Param('lessonId') lessonId: string,
        @Req() req: any,
        @Language() lang: AppLanguage,
    ) {
        return this.journeyService.completeLesson(req.user.userId, lessonId, lang);
    }

    @Post('reset')
    @ApiOperation({
        summary: 'Reset user journey progress',
        description: 'Resets the authenticated user progress back to the first part, published unit, lesson, and day.',
    })
    @ApiResponse({
        status: 201,
        description: 'Journey progress reset successfully.',
    })
    async resetProgress(@Req() req: any, @Language() lang: AppLanguage) {
        return this.journeyService.resetProgress(req.user.userId, lang);
    }
}
