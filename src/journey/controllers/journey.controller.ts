import { Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JourneyService } from '../services/journey.service.js';
import { GetJourneyQueryDto } from '../dtos/get-journey-query.dto.js';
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
        summary: 'Get user learning journey',
        description: 'Retrieves curriculum parts, published units (`isPublished: true` only), and lessons with completion/unlock status (`COMPLETED`, `CURRENT`, `LOCKED`).',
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
                        order: 1,
                        isAvailable: true,
                        isCompleted: false,
                        units: [
                            {
                                id: '674123abc456def789012346',
                                nameAr: 'مخارج الحروف',
                                nameEn: 'Articulation Points',
                                labelAr: 'الجزء الأول - 3 دروس',
                                labelEn: 'Part 1 - 3 lessons',
                                order: 1,
                                isCompleted: false,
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
            },
        },
    })
    @ApiValidationErrorResponse(['onlyAvailable must be a boolean string'])
    async getLearningJourney(
        @Req() req: any,
        @Query() query: GetJourneyQueryDto,
        @Language() lang: AppLanguage,
    ) {
        return this.journeyService.getLearningJourney(req.user.userId, query, lang);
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
        summary: 'Mark a day as completed',
        description: 'Marks the specified day as completed and advances user progress to the next day (or automatically completes the lesson and advances to the next published unit/part).',
    })
    @ApiParam({ name: 'dayId', description: 'Day MongoDB ObjectId', example: '674123abc456def789012348' })
    @ApiResponse({
        status: 201,
        description: 'Day progress updated successfully; returns updated lesson days state.',
    })
    @ApiErrorResponse(400, 'Invalid day ID.', 'Invalid day ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Day not found.', 'Day not found.', 'Not Found')
    async completeDay(
        @Param('dayId') dayId: string,
        @Req() req: any,
        @Language() lang: AppLanguage,
    ) {
        return this.journeyService.completeDay(req.user.userId, dayId, lang);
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
