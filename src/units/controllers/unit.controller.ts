import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UnitService } from '../services/unit.service.js';
import { CreateUnitDto } from '../dtos/create-unit.dto.js';
import { UpdateUnitDto } from '../dtos/update-unit.dto.js';
import { GetUnitsQueryDto } from '../dtos/get-units-query.dto.js';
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

@ApiTags('Admin - Units')
@ApiLanguageHeader()
@ApiAdminAuth()
@Roles(UserRole.ADMIN)
@UseGuards(RolesGuard)
@Controller('units')
export class UnitController {
    constructor(private readonly unitService: UnitService) { }

    @Post()
    @ApiOperation({
        summary: 'Create a new unit',
        description: 'Creates a unit linked to an existing Part. `labelAr` and `labelEn` are generated automatically from the parent part name and lesson count (starting at 0 lessons). Supports `isPublished` (`true`/`false`, defaults to `true`).',
    })
    @ApiResponse({
        status: 201,
        description: 'Unit created successfully.',
        schema: {
            example: {
                message: 'Unit created successfully.',
                unit: {
                    id: '674123abc456def789012346',
                    nameAr: 'مخارج الحروف',
                    nameEn: 'Articulation Points',
                    labelAr: 'الجزء الأول - 0 درس',
                    labelEn: 'Part 1 - 0 lessons',
                    partId: '674123abc456def789012345',
                    isPublished: true,
                    order: 1,
                    part: {
                        id: '674123abc456def789012345',
                        partNameAr: 'الجزء الأول',
                        partNameEn: 'Part 1',
                    },
                },
            },
        },
    })
    @ApiValidationErrorResponse(['Arabic name is required.'])
    @ApiErrorResponse(404, 'Parent part not found.', 'Part not found.', 'Not Found')
    @ApiErrorResponse(409, 'Unit name or order already exists in this part.', 'Unit already exists.', 'Conflict')
    async createUnit(
        @Body() createUnitDto: CreateUnitDto,
        @Language() lang: AppLanguage,
    ) {
        return this.unitService.createUnit(createUnitDto, lang);
    }

    @Get()
    @ApiOperation({
        summary: 'Get all units',
        description: 'Retrieves all units (published and unpublished), optionally filtered by `partId`. Includes the populated `partId` object (`id`, `partNameAr`, `partNameEn`, `order`) and each unit\'s sorted `lessons` with actual `daysCount`.',
    })
    @ApiResponse({
        status: 200,
        description: 'Units retrieved successfully.',
        schema: {
            example: {
                message: 'Units retrieved successfully.',
                count: 1,
                units: [
                    {
                        id: '674123abc456def789012346',
                        nameAr: 'مخارج الحروف',
                        nameEn: 'Articulation Points',
                        labelAr: 'الجزء الأول - 2 دروس',
                        labelEn: 'Part 1 - 2 lessons',
                        isPublished: true,
                        order: 1,
                        partId: {
                            id: '674123abc456def789012345',
                            partNameAr: 'الجزء الأول',
                            partNameEn: 'Part 1',
                            order: 1,
                        },
                        lessonsCount: 2,
                        lessons: [
                            {
                                id: '674123abc456def789012347',
                                nameAr: 'حروف الحلق',
                                nameEn: 'Throat Letters',
                                order: 1,
                                daysCount: 2,
                            },
                            {
                                id: '674123abc456def789012348',
                                nameAr: 'حروف اللسان',
                                nameEn: 'Tongue Letters',
                                order: 2,
                                daysCount: 1,
                            },
                        ],
                        updatedAt: '2026-12-27T06:00:00.000Z',
                    },
                ],
            },
        },
    })
    @ApiValidationErrorResponse(['Part ID must be a valid MongoDB ObjectId.'])
    @ApiErrorResponse(404, 'Filtered Part ID does not exist.', 'Part not found.', 'Not Found')
    async getAllUnits(
        @Query() query: GetUnitsQueryDto,
        @Language() lang: AppLanguage,
    ) {
        return this.unitService.getAllUnits(query, lang);
    }

    @Get(':id')
    @ApiOperation({
        summary: 'Get unit by ID',
        description: 'Retrieves a single unit by ID including the populated `partId` object (`id`, `partNameAr`, `partNameEn`, `order`) and its sorted `lessons` with actual `daysCount`.',
    })
    @ApiParam({ name: 'id', description: 'Unit MongoDB ObjectId', example: '674123abc456def789012346' })
    @ApiResponse({
        status: 200,
        description: 'Unit retrieved successfully.',
        schema: {
            example: {
                message: 'Unit retrieved successfully.',
                unit: {
                    id: '674123abc456def789012346',
                    nameAr: 'مخارج الحروف',
                    nameEn: 'Articulation Points',
                    labelAr: 'الجزء الأول - 2 دروس',
                    labelEn: 'Part 1 - 2 lessons',
                    isPublished: true,
                    order: 1,
                    partId: {
                        id: '674123abc456def789012345',
                        partNameAr: 'الجزء الأول',
                        partNameEn: 'Part 1',
                        order: 1,
                    },
                    lessonsCount: 2,
                    lessons: [
                        {
                            id: '674123abc456def789012347',
                            nameAr: 'حروف الحلق',
                            nameEn: 'Throat Letters',
                            order: 1,
                            daysCount: 2,
                        },
                        {
                            id: '674123abc456def789012348',
                            nameAr: 'حروف اللسان',
                            nameEn: 'Tongue Letters',
                            order: 2,
                            daysCount: 1,
                        },
                    ],
                    updatedAt: '2026-12-27T06:00:00.000Z',
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid unit ID.', 'Invalid unit ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Unit not found.', 'Unit not found.', 'Not Found')
    async getUnitById(
        @Param('id') id: string,
        @Language() lang: AppLanguage,
    ) {
        return this.unitService.getUnitById(id, lang);
    }

    @Patch(':id')
    @ApiOperation({
        summary: 'Update unit by ID',
        description: 'Partially updates unit fields including `isPublished`, `nameAr`, `nameEn`, `order`, or `partId`. If `partId` changes, `labelAr` and `labelEn` are recalculated automatically.',
    })
    @ApiParam({ name: 'id', description: 'Unit MongoDB ObjectId', example: '674123abc456def789012346' })
    @ApiResponse({
        status: 200,
        description: 'Unit updated successfully.',
        schema: {
            example: {
                message: 'Unit updated successfully.',
                unit: {
                    id: '674123abc456def789012346',
                    nameAr: 'مخارج الحروف',
                    nameEn: 'Articulation Points',
                    labelAr: 'الجزء الأول - 3 دروس',
                    labelEn: 'Part 1 - 3 lessons',
                    partId: '674123abc456def789012345',
                    isPublished: false,
                    order: 2,
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid ID or validation error.', 'Invalid unit ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Unit or target part not found.', 'Unit not found.', 'Not Found')
    @ApiErrorResponse(409, 'Duplicate unit name or order in target part.', 'Unit already exists.', 'Conflict')
    async updateUnit(
        @Param('id') id: string,
        @Body() updateUnitDto: UpdateUnitDto,
        @Language() lang: AppLanguage,
    ) {
        return this.unitService.updateUnit(id, updateUnitDto, lang);
    }

    @Delete(':id')
    @ApiOperation({
        summary: 'Delete unit by ID (cascading)',
        description: 'Deletes a unit and cascades deletion to all linked lessons, days, phases, steps, and user progress references.',
    })
    @ApiParam({ name: 'id', description: 'Unit MongoDB ObjectId', example: '674123abc456def789012346' })
    @ApiResponse({
        status: 200,
        description: 'Unit and all linked descendants deleted successfully.',
        schema: {
            example: {
                message: 'Unit deleted successfully.',
                unit: {
                    id: '674123abc456def789012346',
                    nameAr: 'مخارج الحروف',
                    nameEn: 'Articulation Points',
                    labelAr: 'الجزء الأول - 3 دروس',
                    labelEn: 'Part 1 - 3 lessons',
                    partId: '674123abc456def789012345',
                    isPublished: true,
                    order: 1,
                },
                deletedCounts: {
                    lessons: 3,
                    days: 6,
                    steps: 36,
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid unit ID.', 'Invalid unit ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Unit not found.', 'Unit not found.', 'Not Found')
    async deleteUnit(
        @Param('id') id: string,
        @Language() lang: AppLanguage,
    ) {
        return this.unitService.deleteUnit(id, lang);
    }
}