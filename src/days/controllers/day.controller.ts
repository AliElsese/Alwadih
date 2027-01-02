import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { MAX_AUDIO_SIZE_BYTES, type UploadedAudioFile } from '../../storage/services/r2-storage.service.js';
import { DayService } from '../services/day.service.js';
import { CreateDayDto } from '../dtos/create-day.dto.js';
import { UpdateDayDto } from '../dtos/update-day.dto.js';
import { GetDaysQueryDto } from '../dtos/get-days-query.dto.js';
import { GetDayPatternsQueryDto } from '../dtos/get-day-patterns-query.dto.js';
import { GetDayContentQueryDto } from '../dtos/get-day-content-query.dto.js';
import { CreateDayContentDto } from '../dtos/create-day-content.dto.js';
import { CreateDayPhaseContentDto } from '../dtos/create-day-phase-content.dto.js';
import { UpdateDayContentDto } from '../dtos/update-day-content.dto.js';
import { UpdateDayPhaseContentDto } from '../dtos/update-day-phase-content.dto.js';
import { PhaseType } from '../enums/phase-type.enum.js';
import { dayContentPatternExamples } from '../examples/day-content.examples.js';
import { AppLanguage, Language } from '../../common/i18n/language.decorator.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { UserRole } from '../../auth/enums/auth.enum.js';
import { RolesGuard } from '../../auth/guards/roles.guard.js';
import {
    ApiAdminAuth,
    ApiErrorResponse,
    ApiLanguageHeader,
    ApiValidationErrorResponse,
} from '../../common/swagger/swagger.decorators.js';

@ApiTags('Admin - Days')
@ApiLanguageHeader()
@ApiAdminAuth()
@Roles(UserRole.ADMIN)
@UseGuards(RolesGuard)
@Controller('days')
export class DayController {
    constructor(private readonly dayService: DayService) { }

    @Post()
    @ApiOperation({
        summary: 'Create a new day',
        description: 'Creates a study day linked to an existing Lesson with bilingual purpose (`purposeAr`/`purposeEn`), page range (`fromPage`/`toPage`), `pattern` (`PATTERN_1`–`PATTERN_7`), `dayPhases` (`LEARNING`, `EXAMPLES`, `TRAINING`), and optional `expectedTime` (defaults to `15`).',
    })
    @ApiResponse({
        status: 201,
        description: 'Day created successfully.',
        schema: {
            example: {
                message: 'Day created successfully.',
                day: {
                    id: '674123abc456def789012348',
                    nameAr: 'اليوم الأول',
                    nameEn: 'Day 1',
                    hintAr: 'التعرف على حروف الحلق',
                    hintEn: 'Learn throat letters',
                    headerTextAr: 'أهلاً بك في اليوم الأول',
                    headerTextEn: 'Welcome to Day 1',
                    purposeAr: 'إتقان نطق حروف الحلق',
                    purposeEn: 'Master pronunciation of throat letters',
                    fromPage: 1,
                    toPage: 3,
                    pattern: 'PATTERN_1',
                    allowedLayouts: ['BLOCKS'],
                    allowedBlockLayouts: ['GRID-5', 'LETTER-FORMS-WORD-BUILDER', 'GRID-2', 'GRID-4', 'BANNER'],
                    dayPhases: ['LEARNING', 'EXAMPLES', 'TRAINING'],
                    expectedTime: 15,
                    isPublished: true,
                    partId: {
                        id: '674123abc456def789012345',
                        partNameAr: 'الجزء الأول',
                        partNameEn: 'Part 1',
                        order: 1,
                    },
                    unit: {
                        id: '674123abc456def789012346',
                        nameAr: 'الحركات',
                        nameEn: 'Vowels',
                    },
                    lessonId: '674123abc456def789012347',
                    order: 1,
                    updatedAt: '2026-12-27T06:00:00.000Z',
                    lesson: {
                        id: '674123abc456def789012347',
                        nameAr: 'قاعدة الفتح',
                        nameEn: 'Al-Fath Rule',
                        days: 7,
                        unitId: '674123abc456def789012346',
                    },
                },
            },
        },
    })
    @ApiValidationErrorResponse(['dayPhases must contain at least one phase.'])
    @ApiErrorResponse(404, 'Parent lesson not found.', 'Lesson not found.', 'Not Found')
    @ApiErrorResponse(409, 'Day name or order already exists in this lesson.', 'Day already exists.', 'Conflict')
    async createDay(
        @Body() createDayDto: CreateDayDto,
        @Language() lang: AppLanguage,
    ) {
        return this.dayService.createDay(createDayDto, lang);
    }

    @Get(':dayId/content')
    @ApiOperation({
        summary: 'Get day content (saved data or default pattern template)',
        description: 'If the day already has saved steps in the database, returns them grouped by `phaseType` in order with each step\'s `id` and each block\'s saved `data` (`hasContent: true`). Otherwise, returns the default ordered `phases`/`steps`/`blocks` blueprint for the day\'s configured `pattern` (`PATTERN_1`–`PATTERN_7`, `hasContent: false`), plus any extra phases added in `dayPhases` appended as empty phases (`stepsCount: 0`, `steps: []`) with their `order`. Optionally filter to a single phase via `?phaseType=LEARNING|EXAMPLES|TRAINING`.',
    })
    @ApiParam({ name: 'dayId', description: 'Day MongoDB ObjectId', example: '674123abc456def789012348' })
    @ApiResponse({
        status: 200,
        description: 'Day content or default structure retrieved successfully.',
        schema: {
            example: {
                message: 'Day content structure retrieved successfully.',
                dayId: '674123abc456def789012348',
                pattern: 'PATTERN_1',
                isPublished: false,
                hasContent: false,
                dayHasContent: false,
                totalSteps: 5,
                phases: [
                    {
                        order: 1,
                        phaseType: 'LEARNING',
                        hasContent: false,
                        stepsCount: 1,
                        steps: [
                            {
                                order: 1,
                                phaseType: 'LEARNING',
                                layoutType: 'BLOCKS',
                                previewImageUrl: 'https://media.alwadih.org/images/patterns/p1-s1.png',
                                blocks: [
                                    {
                                        order: 1,
                                        layoutType: 'BANNER',
                                        data: {
                                            type: '',
                                            variant: 'DESCRIPTION_ONLY',
                                            descriptionAr: '',
                                            descriptionEn: '',
                                            messageAr: '',
                                            messageEn: '',
                                            labelAr: '',
                                            labelEn: '',
                                            audioUrl: '',
                                        },
                                    },
                                    {
                                        order: 2,
                                        layoutType: 'GRID-5',
                                        data: {
                                            title: '',
                                            subtitle: '',
                                            heading: '',
                                            description: '',
                                            items: [{ text: '', audioUrl: '' }],
                                        },
                                    },
                                ],
                            },
                        ],
                    },
                    {
                        order: 2,
                        phaseType: 'EXAMPLES',
                        stepsCount: 1,
                        steps: [
                            {
                                order: 2,
                                phaseType: 'EXAMPLES',
                                layoutType: 'BLOCKS',
                                previewImageUrl: 'https://media.alwadih.org/images/patterns/p1-s2.png',
                                blocks: [
                                    { order: 1, layoutType: 'BANNER' },
                                    { order: 2, layoutType: 'LETTER-FORMS-WORD-BUILDER' },
                                ],
                            },
                        ],
                    },
                    {
                        order: 3,
                        phaseType: 'TRAINING',
                        stepsCount: 3,
                        steps: [
                            {
                                order: 3,
                                phaseType: 'TRAINING',
                                layoutType: 'BLOCKS',
                                previewImageUrl: 'https://media.alwadih.org/images/patterns/p1-s3.png',
                                blocks: [
                                    { order: 1, layoutType: 'BANNER' },
                                    { order: 2, layoutType: 'GRID-2' },
                                ],
                            },
                            {
                                order: 4,
                                phaseType: 'TRAINING',
                                layoutType: 'BLOCKS',
                                previewImageUrl: 'https://media.alwadih.org/images/patterns/p1-s4.png',
                                blocks: [
                                    { order: 1, layoutType: 'BANNER' },
                                    { order: 2, layoutType: 'GRID-4' },
                                ],
                            },
                            {
                                order: 5,
                                phaseType: 'TRAINING',
                                layoutType: 'BLOCKS',
                                previewImageUrl: 'https://media.alwadih.org/images/patterns/p1-s5.png',
                                blocks: [
                                    { order: 1, layoutType: 'BANNER' },
                                    { order: 2, layoutType: 'GRID-4' },
                                ],
                            },
                        ],
                    },
                ],
            },
        },
    })
    @ApiValidationErrorResponse(['phaseType must be one of: LEARNING, EXAMPLES, TRAINING.'])
    @ApiErrorResponse(400, 'Invalid day ID.', 'Invalid day identifier.', 'Bad Request')
    @ApiErrorResponse(404, 'Day not found.', 'Day not found.', 'Not Found')
    async getDayContentTemplate(
        @Param('dayId') dayId: string,
        @Query() query: GetDayContentQueryDto,
        @Language() lang: AppLanguage,
    ) {
        return this.dayService.getDayContentTemplate(dayId, query, lang);
    }

    @Post(':dayId/content')
    @UseInterceptors(
        AnyFilesInterceptor({
            limits: { fileSize: MAX_AUDIO_SIZE_BYTES, files: 50 },
        }),
    )
    @ApiConsumes('application/json', 'multipart/form-data')
    @ApiOperation({
        summary: 'Create day content (bulk add steps + optional inline audio uploads)',
        description:
            'Adds the ordered list of steps for a Day. Supports both `application/json` (with existing `audioUrl` links) and `multipart/form-data` (send `steps` as a JSON string where new audio slots use `"audioUrl": "file:<fieldName>"` and attach the matching audio files under `<fieldName>`). Attached files (`mp3`, `wav`, `m4a`, `ogg`, `aac`, `webm`, max 4 MB each) are uploaded to Cloudflare R2 and only the resulting public URLs are stored in MongoDB.',
    })
    @ApiParam({ name: 'dayId', description: 'Day MongoDB ObjectId', example: '674123abc456def789012348' })
    @ApiBody({
        type: CreateDayContentDto,
        examples: dayContentPatternExamples,
    })
    @ApiResponse({
        status: 201,
        description: 'Day content created successfully.',
        schema: {
            example: {
                message: 'Day content created successfully.',
                dayId: '674123abc456def789012348',
                count: 1,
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
                                            { text: 'إِ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
                                        ],
                                    },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    })
    @ApiValidationErrorResponse(['steps[0]: This phase is not enabled for the selected day.'])
    @ApiErrorResponse(404, 'Day not found.', 'Day not found.', 'Not Found')
    @ApiErrorResponse(409, 'Duplicate step order inside this day.', 'steps[1]: A step with this order already exists in this day.', 'Conflict')
    async createDayContent(
        @Param('dayId') dayId: string,
        @Body() createDayContentDto: CreateDayContentDto,
        @UploadedFiles() files: UploadedAudioFile[] | undefined,
        @Language() lang: AppLanguage,
    ) {
        return this.dayService.createDayContent(dayId, createDayContentDto, lang, files ?? []);
    }

    @Post(':dayId/content/phases/:phaseType')
    @UseInterceptors(
        AnyFilesInterceptor({
            limits: { fileSize: MAX_AUDIO_SIZE_BYTES, files: 50 },
        }),
    )
    @ApiConsumes('application/json', 'multipart/form-data')
    @ApiOperation({
        summary: 'Add steps for a single phase (staged day content creation)',
        description:
            'Appends steps for one phase (`LEARNING`, `EXAMPLES`, or `TRAINING`) inside a Day, accumulates them with previously saved phases, and marks the Day as draft (`isPublished: false`) until published via `PATCH /days/{dayId}/content/publish`. Supports both `application/json` and `multipart/form-data` inline audio uploads (`file:<fieldName>`).',
    })
    @ApiParam({ name: 'dayId', description: 'Day MongoDB ObjectId', example: '674123abc456def789012348' })
    @ApiParam({ name: 'phaseType', enum: PhaseType, description: 'Phase to append steps to', example: PhaseType.LEARNING })
    @ApiBody({ type: CreateDayPhaseContentDto })
    @ApiResponse({
        status: 201,
        description: 'Phase steps appended and day marked as draft (`isPublished: false`).',
        schema: {
            example: {
                message: 'Day content created successfully.',
                dayId: '674123abc456def789012348',
                phaseType: 'LEARNING',
                isPublished: false,
                count: 1,
                totalDaySteps: 1,
                savedPhases: ['LEARNING'],
                remainingPhases: ['EXAMPLES', 'TRAINING'],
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
                                        variant: 'DESCRIPTION_ONLY',
                                        descriptionAr: 'قاعدة الكسر - الحروف الهجائية بحركة الكسر',
                                        descriptionEn: 'Kasrah Rule - Arabic Alphabet with Kasrah',
                                    },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    })
    @ApiValidationErrorResponse(['steps must contain at least one step.'])
    @ApiErrorResponse(400, 'Invalid day ID, phaseType, block data, or out-of-sequence order warning.', 'phaseType must be LEARNING, EXAMPLES, or TRAINING.', 'Bad Request')
    @ApiErrorResponse(404, 'Day not found.', 'Day not found.', 'Not Found')
    async createDayPhaseContent(
        @Param('dayId') dayId: string,
        @Param('phaseType') phaseType: PhaseType,
        @Body() dto: CreateDayPhaseContentDto,
        @UploadedFiles() files: UploadedAudioFile[] | undefined,
        @Language() lang: AppLanguage,
    ) {
        return this.dayService.createDayPhaseContent(dayId, phaseType, dto, lang, files ?? []);
    }

    @Patch(':dayId/content/phases/:phaseType')
    @UseInterceptors(
        AnyFilesInterceptor({
            limits: { fileSize: MAX_AUDIO_SIZE_BYTES, files: 50 },
        }),
    )
    @ApiConsumes('application/json', 'multipart/form-data')
    @ApiOperation({
        summary: 'Update steps for a single phase (phase-scoped sync + optional inline audio uploads)',
        description:
            'Synchronizes all steps of one phase (`LEARNING`, `EXAMPLES`, or `TRAINING`) inside a Day without affecting other phases or changing `isPublished`. Updates matching `id`s in-place, inserts steps without `id`, deletes omitted steps of this phase (and compacts remaining orders), handles dynamic order shifting across the day, and supports `multipart/form-data` inline audio uploads (`file:<fieldName>`).',
    })
    @ApiParam({ name: 'dayId', description: 'Day MongoDB ObjectId', example: '674123abc456def789012348' })
    @ApiParam({ name: 'phaseType', enum: PhaseType, description: 'Phase whose steps are being updated', example: PhaseType.LEARNING })
    @ApiBody({ type: UpdateDayPhaseContentDto })
    @ApiResponse({
        status: 200,
        description: 'Phase steps updated successfully.',
        schema: {
            example: {
                message: 'Day content updated successfully.',
                dayId: '674123abc456def789012348',
                phaseType: 'LEARNING',
                isPublished: false,
                count: 2,
                deletedCount: 0,
                totalDaySteps: 4,
                savedPhases: ['LEARNING', 'EXAMPLES'],
                remainingPhases: ['TRAINING'],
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
                                        type: 'INFO',
                                        variant: 'DESCRIPTION_ONLY',
                                        descriptionAr: 'قاعدة الكسر - محدثة',
                                        descriptionEn: 'Kasrah Rule - Updated',
                                    },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    })
    @ApiValidationErrorResponse(['steps must be an array.'])
    @ApiErrorResponse(400, 'Invalid day ID, phaseType, unknown step id, or invalid block data.', 'Invalid step data for the specified layout type.', 'Bad Request')
    @ApiErrorResponse(404, 'Day not found.', 'Day not found.', 'Not Found')
    @ApiErrorResponse(409, 'Duplicate step order within the day.', 'A step with this order already exists in this day.', 'Conflict')
    async updateDayPhaseContent(
        @Param('dayId') dayId: string,
        @Param('phaseType') phaseType: PhaseType,
        @Body() dto: UpdateDayPhaseContentDto,
        @UploadedFiles() files: UploadedAudioFile[] | undefined,
        @Language() lang: AppLanguage,
    ) {
        return this.dayService.updateDayPhaseContent(dayId, phaseType, dto, lang, files ?? []);
    }

    @Patch(':dayId/content/publish')
    @ApiOperation({
        summary: 'Publish day content (set isPublished = true)',
        description:
            'Publishes a day whose content was built phase-by-phase by flipping `isPublished` from `false` to `true`, making it visible in the user learning journey. Requires at least one saved step.',
    })
    @ApiParam({ name: 'dayId', description: 'Day MongoDB ObjectId', example: '674123abc456def789012348' })
    @ApiResponse({
        status: 200,
        description: 'Day content published successfully.',
        schema: {
            example: {
                message: 'Day content published successfully.',
                dayId: '674123abc456def789012348',
                isPublished: true,
                totalSteps: 5,
                savedPhases: ['LEARNING', 'EXAMPLES', 'TRAINING'],
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid day ID or day has no steps yet.', 'Cannot publish day content before adding at least one step.', 'Bad Request')
    @ApiErrorResponse(404, 'Day not found.', 'Day not found.', 'Not Found')
    async publishDayContent(
        @Param('dayId') dayId: string,
        @Language() lang: AppLanguage,
    ) {
        return this.dayService.publishDayContent(dayId, lang);
    }

    @Patch(':dayId/content')
    @UseInterceptors(
        AnyFilesInterceptor({
            limits: { fileSize: MAX_AUDIO_SIZE_BYTES, files: 50 },
        }),
    )
    @ApiConsumes('application/json', 'multipart/form-data')
    @ApiOperation({
        summary: 'Update day content (whole-day bulk sync + optional inline audio uploads)',
        description:
            'Atomically synchronizes all steps of an existing Day. Supports both `application/json` and `multipart/form-data` (send `steps` as a JSON string with `"audioUrl": "file:<fieldName>"` placeholders and attach matching audio files to auto-upload to Cloudflare R2). Updates matching `id`s in-place, inserts new steps, deletes omitted steps, and never modifies `isPublished`.',
    })
    @ApiParam({ name: 'dayId', description: 'Day MongoDB ObjectId', example: '674123abc456def789012348' })
    @ApiResponse({
        status: 200,
        description: 'Day content updated successfully.',
        schema: {
            example: {
                message: 'Day content updated successfully.',
                dayId: '674123abc456def789012348',
                count: 2,
                deletedCount: 0,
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
                                        type: 'INFO',
                                        variant: 'DESCRIPTION_MESSAGE',
                                        descriptionAr: 'اقرأ الأمثلة التالية',
                                        messageAr: 'اضغط للاستماع',
                                    },
                                },
                            ],
                        },
                    },
                ],
            },
        },
    })
    @ApiValidationErrorResponse(['steps must be an array.'])
    @ApiErrorResponse(400, 'Invalid day ID, unknown step id, disabled phase, or invalid block data.', 'Invalid step data for the specified layout type.', 'Bad Request')
    @ApiErrorResponse(404, 'Day not found.', 'Day not found.', 'Not Found')
    @ApiErrorResponse(409, 'Duplicate step order within the day.', 'A step with this order already exists in this day.', 'Conflict')
    async updateDayContent(
        @Param('dayId') dayId: string,
        @Body() updateDayContentDto: UpdateDayContentDto,
        @UploadedFiles() files: UploadedAudioFile[] | undefined,
        @Language() lang: AppLanguage,
    ) {
        return this.dayService.updateDayContent(dayId, updateDayContentDto, lang, files ?? []);
    }

    @Get('patterns')
    @ApiOperation({
        summary: 'Get day patterns and their allowed layouts with sample data (optionally filtered by partId)',
        description:
            'Returns all 18 day patterns (`PATTERN_1`–`PATTERN_18`) by default, or filters by optional `partId` query parameter (Part 1 -> `PATTERN_17`–`PATTERN_18`, Part 2 -> `PATTERN_1`–`PATTERN_7`, Part 3 -> `PATTERN_8`–`PATTERN_16`).',
    })
    @ApiResponse({
        status: 200,
        description: 'Day patterns retrieved successfully.',
        schema: {
            example: {
                message: 'Day patterns retrieved successfully.',
                part: {
                    id: '674123abc456def789012346',
                    partNameAr: 'الجزء الثاني',
                    partNameEn: 'Part 2',
                    color: 'BLUE',
                    order: 2,
                },
                count: 7,
                patterns: [
                    {
                        pattern: 'PATTERN_1',
                        defaultPhases: ['LEARNING', 'EXAMPLES', 'TRAINING'],
                        allowedLayouts: ['BLOCKS'],
                        allowedBlockLayouts: ['GRID-5', 'LETTER-FORMS-WORD-BUILDER', 'GRID-2', 'GRID-4', 'BANNER'],
                        layouts: [],
                        blockLayouts: [],
                    },
                    {
                        pattern: 'PATTERN_2',
                        defaultPhases: ['LEARNING', 'EXAMPLES'],
                        allowedLayouts: ['BLOCKS'],
                        allowedBlockLayouts: ['RULE-CARD', 'NUMBERED-NOTES', 'GRID-3', 'BANNER', 'TRANSFORM-TABLE', 'PARTS-TO-WORD', 'QURAN-EXAMPLES'],
                        layouts: [],
                        blockLayouts: [],
                    },
                    {
                        pattern: 'PATTERN_3',
                        defaultPhases: ['LEARNING', 'EXAMPLES'],
                        allowedLayouts: ['BLOCKS'],
                        allowedBlockLayouts: ['RULE-CARD', 'NUMBERED-NOTES', 'BANNER', 'TRANSFORM-TABLE', 'NOTEBOOK-PAIRS', 'PARTS-TO-WORD'],
                        layouts: [],
                        blockLayouts: [],
                    },
                    {
                        pattern: 'PATTERN_4',
                        defaultPhases: ['LEARNING', 'EXAMPLES'],
                        allowedLayouts: ['BLOCKS'],
                        allowedBlockLayouts: ['RULE-CARD', 'BANNER', 'NOTEBOOK-PAIRS', 'TRANSFORM-TABLE', 'QURAN-EXAMPLES'],
                        layouts: [],
                        blockLayouts: [],
                    },
                    {
                        pattern: 'PATTERN_5',
                        defaultPhases: ['LEARNING', 'EXAMPLES'],
                        allowedLayouts: ['BLOCKS'],
                        allowedBlockLayouts: ['NUMBERED-NOTES', 'GRID-3', 'GRID-2', 'BANNER'],
                        layouts: [],
                        blockLayouts: [],
                    },
                    {
                        pattern: 'PATTERN_6',
                        defaultPhases: ['TRAINING'],
                        allowedLayouts: ['BLOCKS'],
                        allowedBlockLayouts: ['BANNER', 'QURAN-EXAMPLES'],
                        layouts: [],
                        blockLayouts: [],
                    },
                    {
                        pattern: 'PATTERN_7',
                        defaultPhases: ['LEARNING', 'EXAMPLES'],
                        allowedLayouts: ['BLOCKS'],
                        allowedBlockLayouts: ['BANNER', 'QURAN-EXAMPLES', 'GRID-4', 'NOTE-COLUMNS'],
                        layouts: [],
                        blockLayouts: [],
                    },
                ],
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid Part ID format.', 'Invalid part ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Part not found.', 'Part not found.', 'Not Found')
    getDayPatterns(
        @Query() query: GetDayPatternsQueryDto,
        @Language() lang: AppLanguage,
    ) {
        return this.dayService.getDayPatterns(lang, query.partId);
    }

    @Get()
    @ApiOperation({ summary: 'Get all days', description: 'Retrieves all days sorted by `order`, optionally filtered by `partId`, `lessonId`, and/or `isPublished` (`true`/`1` or `false`/`0`), including each day\'s populated `partId` object (`id`, `partNameAr`, `partNameEn`, `order`), `unit` object, and linked `lesson`.' })
    @ApiResponse({
        status: 200,
        description: 'Days retrieved successfully.',
        schema: {
            example: {
                message: 'Days retrieved successfully.',
                count: 1,
                days: [
                    {
                        id: '674123abc456def789012348',
                        nameAr: 'اليوم الأول',
                        nameEn: 'Day 1',
                        hintAr: 'التعرف على حروف الحلق',
                        hintEn: 'Learn throat letters',
                        headerTextAr: 'أهلاً بك في اليوم الأول',
                        headerTextEn: 'Welcome to Day 1',
                        purposeAr: 'إتقان نطق حروف الحلق',
                        purposeEn: 'Master pronunciation of throat letters',
                        fromPage: 1,
                        toPage: 3,
                        pattern: 'PATTERN_1',
                        allowedLayouts: ['BLOCKS'],
                        allowedBlockLayouts: ['GRID-5', 'LETTER-FORMS-WORD-BUILDER', 'GRID-2', 'GRID-4', 'BANNER'],
                        dayPhases: ['LEARNING', 'EXAMPLES', 'TRAINING'],
                        expectedTime: 15,
                        isPublished: true,
                        partId: {
                            id: '674123abc456def789012345',
                            partNameAr: 'الجزء الأول',
                            partNameEn: 'Part 1',
                            order: 1,
                        },
                        unit: {
                            id: '674123abc456def789012346',
                            nameAr: 'الحركات',
                            nameEn: 'Vowels',
                        },
                        lessonId: '674123abc456def789012347',
                        order: 1,
                        updatedAt: '2026-12-27T06:00:00.000Z',
                        lesson: {
                            id: '674123abc456def789012347',
                            nameAr: 'قاعدة الفتح',
                            nameEn: 'Al-Fath Rule',
                            days: 7,
                            unitId: '674123abc456def789012346',
                        },
                    },
                ],
            },
        },
    })
    @ApiValidationErrorResponse(['Lesson ID must be a valid MongoDB ObjectId.'])
    @ApiErrorResponse(404, 'Filtered Lesson ID not found.', 'Lesson not found.', 'Not Found')
    async getAllDays(
        @Query() query: GetDaysQueryDto,
        @Language() lang: AppLanguage,
    ) {
        return this.dayService.getAllDays(query, lang);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get day by ID' })
    @ApiParam({ name: 'id', description: 'Day MongoDB ObjectId', example: '674123abc456def789012348' })
    @ApiResponse({
        status: 200,
        description: 'Day retrieved successfully.',
        schema: {
            example: {
                message: 'Day retrieved successfully.',
                day: {
                    id: '674123abc456def789012348',
                    nameAr: 'اليوم الأول',
                    nameEn: 'Day 1',
                    hintAr: 'التعرف على حروف الحلق',
                    hintEn: 'Learn throat letters',
                    headerTextAr: 'أهلاً بك في اليوم الأول',
                    headerTextEn: 'Welcome to Day 1',
                    purposeAr: 'إتقان نطق حروف الحلق',
                    purposeEn: 'Master pronunciation of throat letters',
                    fromPage: 1,
                    toPage: 3,
                    pattern: 'PATTERN_1',
                    allowedLayouts: ['BLOCKS'],
                    allowedBlockLayouts: ['GRID-5', 'LETTER-FORMS-WORD-BUILDER', 'GRID-2', 'GRID-4', 'BANNER'],
                    dayPhases: ['LEARNING', 'EXAMPLES', 'TRAINING'],
                    expectedTime: 15,
                    isPublished: true,
                    partId: {
                        id: '674123abc456def789012345',
                        partNameAr: 'الجزء الأول',
                        partNameEn: 'Part 1',
                        order: 1,
                    },
                    unit: {
                        id: '674123abc456def789012346',
                        nameAr: 'الحركات',
                        nameEn: 'Vowels',
                    },
                    lessonId: '674123abc456def789012347',
                    order: 1,
                    updatedAt: '2026-12-27T06:00:00.000Z',
                    lesson: {
                        id: '674123abc456def789012347',
                        nameAr: 'قاعدة الفتح',
                        nameEn: 'Al-Fath Rule',
                        days: 7,
                        unitId: '674123abc456def789012346',
                    },
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid day ID.', 'Invalid day ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Day not found.', 'Day not found.', 'Not Found')
    async getDayById(
        @Param('id') id: string,
        @Language() lang: AppLanguage,
    ) {
        return this.dayService.getDayById(id, lang);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update day by ID' })
    @ApiParam({ name: 'id', description: 'Day MongoDB ObjectId', example: '674123abc456def789012348' })
    @ApiResponse({
        status: 200,
        description: 'Day updated successfully.',
        schema: {
            example: {
                message: 'Day updated successfully.',
                day: {
                    id: '674123abc456def789012348',
                    nameAr: 'اليوم الأول - معدل',
                    nameEn: 'Day 1 - Updated',
                    purposeAr: 'هدف محدث',
                    purposeEn: 'Updated purpose',
                    fromPage: 2,
                    toPage: 4,
                    pattern: 'PATTERN_1',
                    allowedLayouts: ['BLOCKS'],
                    allowedBlockLayouts: ['GRID-5', 'LETTER-FORMS-WORD-BUILDER', 'GRID-2', 'GRID-4', 'BANNER'],
                    dayPhases: ['LEARNING', 'TRAINING'],
                    expectedTime: 20,
                    lessonId: '674123abc456def789012347',
                    order: 2,
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid day ID or validation error.', 'Invalid day ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Day or target lesson not found.', 'Day not found.', 'Not Found')
    @ApiErrorResponse(409, 'Duplicate day name or order in target lesson.', 'Day already exists.', 'Conflict')
    async updateDay(
        @Param('id') id: string,
        @Body() updateDayDto: UpdateDayDto,
        @Language() lang: AppLanguage,
    ) {
        return this.dayService.updateDay(id, updateDayDto, lang);
    }

    @Delete(':id')
    @ApiOperation({
        summary: 'Delete day by ID (cascading)',
        description: 'Deletes a day and cascades deletion to all linked steps and user progress references.',
    })
    @ApiParam({ name: 'id', description: 'Day MongoDB ObjectId', example: '674123abc456def789012348' })
    @ApiResponse({
        status: 200,
        description: 'Day and all linked steps deleted successfully.',
        schema: {
            example: {
                message: 'Day deleted successfully.',
                day: {
                    id: '674123abc456def789012348',
                    nameAr: 'اليوم الأول',
                    nameEn: 'Day 1',
                    purposeAr: 'إتقان نطق حروف الحلق',
                    purposeEn: 'Master pronunciation of throat letters',
                    fromPage: 1,
                    toPage: 3,
                    pattern: 'PATTERN_1',
                    allowedLayouts: ['BLOCKS'],
                    allowedBlockLayouts: ['GRID-5', 'LETTER-FORMS-WORD-BUILDER', 'GRID-2', 'GRID-4', 'BANNER'],
                    dayPhases: ['LEARNING', 'EXAMPLES', 'TRAINING'],
                    expectedTime: 15,
                    isPublished: true,
                    partId: {
                        id: '674123abc456def789012345',
                        partNameAr: 'الجزء الأول',
                        partNameEn: 'Part 1',
                        order: 1,
                    },
                    unit: {
                        id: '674123abc456def789012346',
                        nameAr: 'الحركات',
                        nameEn: 'Vowels',
                    },
                    lessonId: '674123abc456def789012347',
                    order: 1,
                    updatedAt: '2026-12-27T06:00:00.000Z',
                    lesson: {
                        id: '674123abc456def789012347',
                        nameAr: 'قاعدة الفتح',
                        nameEn: 'Al-Fath Rule',
                        days: 7,
                        unitId: '674123abc456def789012346',
                    },
                },
                deletedCounts: {
                    steps: 6,
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid day ID.', 'Invalid day ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Day not found.', 'Day not found.', 'Not Found')
    async deleteDay(
        @Param('id') id: string,
        @Language() lang: AppLanguage,
    ) {
        return this.dayService.deleteDay(id, lang);
    }
}
