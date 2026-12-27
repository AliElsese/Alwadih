import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PartService } from '../services/part.service.js';
import { AddPartDto } from '../dtos/add-part.dto.js';
import { UpdatePartDto } from '../dtos/update-part.dto.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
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

@ApiTags('Admin - Parts')
@ApiLanguageHeader()
@ApiAdminAuth()
@Roles(UserRole.ADMIN)
@UseGuards(RolesGuard)
@Controller('parts')
export class PartController {
    constructor(private readonly partService: PartService) { }

    @Post()
    @ApiOperation({
        summary: 'Create a new curriculum part',
        description: 'Creates a new top-level curriculum part with unique Arabic and English names.',
    })
    @ApiResponse({
        status: 201,
        description: 'Part created successfully.',
        schema: {
            example: {
                message: 'Part created successfully.',
                part: {
                    id: '674123abc456def789012345',
                    partNameAr: 'الجزء الأول',
                    partNameEn: 'Part 1',
                    color: 'RED',
                    order: 1,
                    updatedAt: '2026-12-27T06:00:00.000Z',
                },
            },
        },
    })
    @ApiValidationErrorResponse(['Part name is required.'])
    @ApiErrorResponse(409, 'Part name or order already exists.', 'Part already exists.', 'Conflict')
    async addPart(
        @Body() addPartDto: AddPartDto,
        @Language() lang: AppLanguage,
    ) {
        return this.partService.addPart(addPartDto, lang);
    }

    @Get()
    @ApiOperation({
        summary: 'Get all curriculum parts',
        description: 'Retrieves all parts ordered chronologically by creation date.',
    })
    @ApiResponse({
        status: 200,
        description: 'Parts retrieved successfully.',
        schema: {
            example: {
                message: 'Parts retrieved successfully.',
                count: 1,
                parts: [
                    {
                        id: '674123abc456def789012345',
                        partNameAr: 'الجزء الأول',
                        partNameEn: 'Part 1',
                        color: 'RED',
                        order: 1,
                        updatedAt: '2026-12-27T06:00:00.000Z',
                    },
                ],
            },
        },
    })
    async getAllParts(
        @Query() query: PaginationQueryDto,
        @Language() lang: AppLanguage,
    ) {
        return this.partService.getAllParts(lang, query);
    }

    @Get(':id')
    @ApiOperation({
        summary: 'Get part by ID',
        description: 'Retrieves a single curriculum part by its MongoDB ObjectId.',
    })
    @ApiParam({ name: 'id', description: 'Part MongoDB ObjectId', example: '674123abc456def789012345' })
    @ApiResponse({
        status: 200,
        description: 'Part retrieved successfully.',
        schema: {
            example: {
                message: 'Part retrieved successfully.',
                part: {
                    id: '674123abc456def789012345',
                    partNameAr: 'الجزء الأول',
                    partNameEn: 'Part 1',
                    color: 'RED',
                    order: 1,
                    updatedAt: '2026-12-27T06:00:00.000Z',
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid ObjectId format.', 'Invalid part ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Part not found.', 'Part not found.', 'Not Found')
    async getPartById(
        @Param('id') id: string,
        @Language() lang: AppLanguage,
    ) {
        return this.partService.getPartById(id, lang);
    }

    @Patch(':id')
    @ApiOperation({
        summary: 'Update part by ID',
        description: 'Partially updates an existing part Arabic and/or English name.',
    })
    @ApiParam({ name: 'id', description: 'Part MongoDB ObjectId', example: '674123abc456def789012345' })
    @ApiResponse({
        status: 200,
        description: 'Part updated successfully.',
        schema: {
            example: {
                message: 'Part updated successfully.',
                part: {
                    id: '674123abc456def789012345',
                    partNameAr: 'الجزء الأول - المحدث',
                    partNameEn: 'Part 1 - Updated',
                    color: 'BLUE',
                    order: 2,
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid part ID or validation error.', 'Invalid part ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Part not found.', 'Part not found.', 'Not Found')
    @ApiErrorResponse(409, 'Duplicate part name or order.', 'Part already exists.', 'Conflict')
    async updatePart(
        @Param('id') id: string,
        @Body() updatePartDto: UpdatePartDto,
        @Language() lang: AppLanguage,
    ) {
        return this.partService.updatePart(id, updatePartDto, lang);
    }

    @Delete(':id')
    @ApiOperation({
        summary: 'Delete part by ID (cascading)',
        description: 'Deletes a curriculum part and cascades deletion to all linked units, lessons, days, phases, steps, and user progress references.',
    })
    @ApiParam({ name: 'id', description: 'Part MongoDB ObjectId', example: '674123abc456def789012345' })
    @ApiResponse({
        status: 200,
        description: 'Part and all linked descendants deleted successfully.',
        schema: {
            example: {
                message: 'Part deleted successfully.',
                part: {
                    id: '674123abc456def789012345',
                    partNameAr: 'الجزء الأول',
                    partNameEn: 'Part 1',
                    color: 'RED',
                    order: 1,
                    updatedAt: '2026-12-27T06:00:00.000Z',
                },
                deletedCounts: {
                    units: 2,
                    lessons: 6,
                    days: 12,
                    steps: 72,
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid part ID.', 'Invalid part ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Part not found.', 'Part not found.', 'Not Found')
    async deletePart(
        @Param('id') id: string,
        @Language() lang: AppLanguage,
    ) {
        return this.partService.deletePart(id, lang);
    }
}

