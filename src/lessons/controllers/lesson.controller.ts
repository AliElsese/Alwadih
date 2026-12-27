import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { LessonService } from '../services/lesson.service.js';
import { CreateLessonDto } from '../dtos/create-lesson.dto.js';
import { UpdateLessonDto } from '../dtos/update-lesson.dto.js';
import { GetLessonsQueryDto } from '../dtos/get-lessons-query.dto.js';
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

@ApiTags('Admin - Lessons')
@ApiLanguageHeader()
@ApiAdminAuth()
@Roles(UserRole.ADMIN)
@UseGuards(RolesGuard)
@Controller('lessons')
export class LessonController {
    constructor(private readonly lessonService: LessonService) { }

    @Post()
    @ApiOperation({
        summary: 'Create a new lesson',
        description: 'Creates a lesson linked to an existing Unit after validating that `unitId` belongs to `partId` (`partId` is validated only and not stored on the Lesson document). `days` starts at `0` and is automatically recalculated as Days are added/moved/deleted.',
    })
    @ApiResponse({
        status: 201,
        description: 'Lesson created successfully.',
        schema: {
            example: {
                message: 'Lesson created successfully.',
                lesson: {
                    id: '674123abc456def789012347',
                    nameAr: 'الدرس الأول: الحروف الحلقية',
                    nameEn: 'Lesson 1: Throat Letters',
                    days: 0,
                    fromPage: 1,
                    toPage: 5,
                    isPublished: true,
                    partId: '674123abc456def789012345',
                    unitId: '674123abc456def789012346',
                    order: 1,
                    unit: {
                        id: '674123abc456def789012346',
                        nameAr: 'مخارج الحروف',
                        nameEn: 'Articulation Points',
                        labelAr: 'الجزء الأول - 1 درس',
                        labelEn: 'Part 1 - 1 lesson',
                        partId: '674123abc456def789012345',
                    },
                },
            },
        },
    })
    @ApiValidationErrorResponse(['End page (toPage) must be greater than or equal to start page (fromPage).'])
    @ApiErrorResponse(404, 'Parent part or unit not found.', 'Unit not found.', 'Not Found')
    @ApiErrorResponse(409, 'Lesson name or order already exists in this unit.', 'Lesson already exists.', 'Conflict')
    async createLesson(
        @Body() createLessonDto: CreateLessonDto,
        @Language() lang: AppLanguage,
    ) {
        return this.lessonService.createLesson(createLessonDto, lang);
    }

    @Get()
    @ApiOperation({
        summary: 'Get all lessons',
        description: 'Retrieves all lessons sorted by `order`, optionally filtered by `partId`, `unitId`, and/or `isPublished` (`true`/`1` or `false`/`0`). Each lesson includes its parent `partId`, `fromPage`, `toPage`, `isPublished`, `daysCount`, and sorted `days` (with `pattern` and `dayPhases`).',
    })
    @ApiResponse({
        status: 200,
        description: 'Lessons retrieved successfully.',
        schema: {
            example: {
                message: 'Lessons retrieved successfully.',
                count: 1,
                lessons: [
                    {
                        id: '674123abc456def789012347',
                        nameAr: 'الدرس الأول: الحروف الحلقية',
                        nameEn: 'Lesson 1: Throat Letters',
                        daysCount: 1,
                        fromPage: 1,
                        toPage: 5,
                        isPublished: true,
                        partId: '674123abc456def789012345',
                        unitId: '674123abc456def789012346',
                        order: 1,
                        updatedAt: '2026-12-27T06:00:00.000Z',
                        unit: {
                            id: '674123abc456def789012346',
                            nameAr: 'مخارج الحروف',
                            nameEn: 'Articulation Points',
                            labelAr: 'الجزء الأول - 1 درس',
                            labelEn: 'Part 1 - 1 lesson',
                            partId: '674123abc456def789012345',
                        },
                        days: [
                            {
                                id: '674123abc456def789012348',
                                nameAr: 'اليوم الأول',
                                nameEn: 'Day 1',
                                order: 1,
                                pattern: 'PATTERN_1',
                                dayPhases: ['LEARNING', 'EXAMPLES', 'TRAINING'],
                                fromPage: 1,
                                toPage: 3,
                                expectedTime: 15,
                            },
                        ],
                    },
                ],
            },
        },
    })
    @ApiValidationErrorResponse(['Unit ID must be a valid MongoDB ObjectId.'])
    @ApiErrorResponse(404, 'Filtered Part ID or Unit ID not found.', 'Unit not found.', 'Not Found')
    async getAllLessons(
        @Query() query: GetLessonsQueryDto,
        @Language() lang: AppLanguage,
    ) {
        return this.lessonService.getAllLessons(query, lang);
    }

    @Get(':id')
    @ApiOperation({
        summary: 'Get lesson by ID',
        description: 'Retrieves a single lesson by ID including `daysCount` and its sorted `days` (with `pattern` and `dayPhases`).',
    })
    @ApiParam({ name: 'id', description: 'Lesson MongoDB ObjectId', example: '674123abc456def789012347' })
    @ApiResponse({
        status: 200,
        description: 'Lesson retrieved successfully.',
        schema: {
            example: {
                message: 'Lesson retrieved successfully.',
                lesson: {
                    id: '674123abc456def789012347',
                    nameAr: 'الدرس الأول: الحروف الحلقية',
                    nameEn: 'Lesson 1: Throat Letters',
                    daysCount: 1,
                    fromPage: 1,
                    toPage: 5,
                    isPublished: true,
                    partId: '674123abc456def789012345',
                    unitId: '674123abc456def789012346',
                    order: 1,
                    updatedAt: '2026-12-27T06:00:00.000Z',
                    days: [
                        {
                            id: '674123abc456def789012348',
                            nameAr: 'اليوم الأول',
                            nameEn: 'Day 1',
                            order: 1,
                            pattern: 'PATTERN_1',
                            dayPhases: ['LEARNING', 'EXAMPLES', 'TRAINING'],
                            fromPage: 1,
                            toPage: 3,
                            expectedTime: 15,
                        },
                    ],
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid lesson ID.', 'Invalid lesson ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Lesson not found.', 'Lesson not found.', 'Not Found')
    async getLessonById(
        @Param('id') id: string,
        @Language() lang: AppLanguage,
    ) {
        return this.lessonService.getLessonById(id, lang);
    }

    @Patch(':id')
    @ApiOperation({
        summary: 'Update lesson by ID',
        description: 'Partially updates lesson fields including `nameAr`, `nameEn`, `fromPage`, `toPage`, `isPublished`, `order`, or `unitId` (with optional `partId` validation). `days` is auto-calculated from linked Day records.',
    })
    @ApiParam({ name: 'id', description: 'Lesson MongoDB ObjectId', example: '674123abc456def789012347' })
    @ApiResponse({
        status: 200,
        description: 'Lesson updated successfully.',
        schema: {
            example: {
                message: 'Lesson updated successfully.',
                lesson: {
                    id: '674123abc456def789012347',
                    nameAr: 'الدرس الأول - معدل',
                    nameEn: 'Lesson 1 - Updated',
                    days: 2,
                    fromPage: 2,
                    toPage: 8,
                    isPublished: false,
                    partId: '674123abc456def789012345',
                    unitId: '674123abc456def789012346',
                    order: 2,
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid lesson ID or validation error.', 'Invalid lesson ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Lesson or unit not found.', 'Lesson not found.', 'Not Found')
    @ApiErrorResponse(409, 'Duplicate lesson name or order in target unit.', 'Lesson already exists.', 'Conflict')
    async updateLesson(
        @Param('id') id: string,
        @Body() updateLessonDto: UpdateLessonDto,
        @Language() lang: AppLanguage,
    ) {
        return this.lessonService.updateLesson(id, updateLessonDto, lang);
    }

    @Delete(':id')
    @ApiOperation({
        summary: 'Delete lesson by ID (cascading)',
        description: 'Deletes a lesson, cascades deletion to all linked days, phases, steps, and user progress references, and updates parent unit labels.',
    })
    @ApiParam({ name: 'id', description: 'Lesson MongoDB ObjectId', example: '674123abc456def789012347' })
    @ApiResponse({
        status: 200,
        description: 'Lesson and all linked descendants deleted successfully.',
        schema: {
            example: {
                message: 'Lesson deleted successfully.',
                lesson: {
                    id: '674123abc456def789012347',
                    nameAr: 'الدرس الأول: الحروف الحلقية',
                    nameEn: 'Lesson 1: Throat Letters',
                    days: 2,
                    fromPage: 1,
                    toPage: 5,
                    isPublished: true,
                    partId: '674123abc456def789012345',
                    unitId: '674123abc456def789012346',
                    order: 1,
                },
                deletedCounts: {
                    days: 3,
                    steps: 18,
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid lesson ID.', 'Invalid lesson ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Lesson not found.', 'Lesson not found.', 'Not Found')
    async deleteLesson(
        @Param('id') id: string,
        @Language() lang: AppLanguage,
    ) {
        return this.lessonService.deleteLesson(id, lang);
    }
}

