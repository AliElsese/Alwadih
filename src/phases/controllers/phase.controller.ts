import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PhaseService } from '../services/phase.service.js';
import { CreatePhaseDto } from '../dtos/create-phase.dto.js';
import { UpdatePhaseDto } from '../dtos/update-phase.dto.js';
import { GetPhasesQueryDto } from '../dtos/get-phases-query.dto.js';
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

@ApiTags('Admin - Phases')
@ApiLanguageHeader()
@ApiAdminAuth()
@Roles(UserRole.ADMIN)
@UseGuards(RolesGuard)
@Controller('phases')
export class PhaseController {
    constructor(private readonly phaseService: PhaseService) { }

    @Post()
    @ApiOperation({
        summary: 'Create a new phase',
        description: 'Creates a phase (`LEARNING`, `EXAMPLES`, or `TRAINING`) linked to an existing Day. Only one phase of each type is allowed per day.',
    })
    @ApiResponse({
        status: 201,
        description: 'Phase created successfully.',
        schema: {
            example: {
                message: 'Phase created successfully.',
                phase: {
                    id: '674123abc456def789012349',
                    type: 'LEARNING',
                    descriptionAr: 'الشرح النظري للحروف',
                    descriptionEn: 'Theoretical explanation of letters',
                    dayId: '674123abc456def789012348',
                    order: 1,
                },
            },
        },
    })
    @ApiValidationErrorResponse(['Phase type must be one of: LEARNING, EXAMPLES, TRAINING.'])
    @ApiErrorResponse(404, 'Parent day not found.', 'Day not found.', 'Not Found')
    @ApiErrorResponse(409, 'Phase type or order already exists in this day.', 'Phase already exists.', 'Conflict')
    async createPhase(
        @Body() createPhaseDto: CreatePhaseDto,
        @Language() lang: AppLanguage,
    ) {
        return this.phaseService.createPhase(createPhaseDto, lang);
    }

    @Get()
    @ApiOperation({ summary: 'Get all phases', description: 'Retrieves all phases ordered chronologically, optionally filtered by `dayId`.' })
    @ApiResponse({
        status: 200,
        description: 'Phases retrieved successfully.',
        schema: {
            example: {
                message: 'Phases retrieved successfully.',
                count: 1,
                phases: [
                    {
                        id: '674123abc456def789012349',
                        type: 'LEARNING',
                        descriptionAr: 'الشرح النظري للحروف',
                        descriptionEn: 'Theoretical explanation of letters',
                        dayId: '674123abc456def789012348',
                        order: 1,
                    },
                ],
            },
        },
    })
    @ApiValidationErrorResponse(['Day ID must be a valid MongoDB ObjectId.'])
    @ApiErrorResponse(404, 'Filtered Day ID not found.', 'Day not found.', 'Not Found')
    async getAllPhases(
        @Query() query: GetPhasesQueryDto,
        @Language() lang: AppLanguage,
    ) {
        return this.phaseService.getAllPhases(query, lang);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get phase by ID' })
    @ApiParam({ name: 'id', description: 'Phase MongoDB ObjectId', example: '674123abc456def789012349' })
    @ApiResponse({
        status: 200,
        description: 'Phase retrieved successfully.',
        schema: {
            example: {
                message: 'Phase retrieved successfully.',
                phase: {
                    id: '674123abc456def789012349',
                    type: 'LEARNING',
                    descriptionAr: 'الشرح النظري للحروف',
                    descriptionEn: 'Theoretical explanation of letters',
                    dayId: '674123abc456def789012348',
                    order: 1,
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid phase ID.', 'Invalid phase ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Phase not found.', 'Phase not found.', 'Not Found')
    async getPhaseById(
        @Param('id') id: string,
        @Language() lang: AppLanguage,
    ) {
        return this.phaseService.getPhaseById(id, lang);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update phase by ID' })
    @ApiParam({ name: 'id', description: 'Phase MongoDB ObjectId', example: '674123abc456def789012349' })
    @ApiResponse({
        status: 200,
        description: 'Phase updated successfully.',
        schema: {
            example: {
                message: 'Phase updated successfully.',
                phase: {
                    id: '674123abc456def789012349',
                    type: 'EXAMPLES',
                    descriptionAr: 'أمثلة تطبيقية',
                    descriptionEn: 'Practical examples',
                    dayId: '674123abc456def789012348',
                    order: 2,
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid phase ID or validation error.', 'Invalid phase ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Phase or target day not found.', 'Phase not found.', 'Not Found')
    @ApiErrorResponse(409, 'Duplicate phase type or order in target day.', 'Phase already exists.', 'Conflict')
    async updatePhase(
        @Param('id') id: string,
        @Body() updatePhaseDto: UpdatePhaseDto,
        @Language() lang: AppLanguage,
    ) {
        return this.phaseService.updatePhase(id, updatePhaseDto, lang);
    }

    @Delete(':id')
    @ApiOperation({
        summary: 'Delete phase by ID (cascading)',
        description: 'Deletes a phase and cascades deletion to all linked steps and user progress references.',
    })
    @ApiParam({ name: 'id', description: 'Phase MongoDB ObjectId', example: '674123abc456def789012349' })
    @ApiResponse({
        status: 200,
        description: 'Phase and all linked steps deleted successfully.',
        schema: {
            example: {
                message: 'Phase deleted successfully.',
                phase: {
                    id: '674123abc456def789012349',
                    type: 'LEARNING',
                    descriptionAr: 'الشرح النظري للحروف',
                    descriptionEn: 'Theoretical explanation of letters',
                    dayId: '674123abc456def789012348',
                    order: 1,
                },
                deletedCounts: {
                    steps: 4,
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid phase ID.', 'Invalid phase ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Phase not found.', 'Phase not found.', 'Not Found')
    async deletePhase(
        @Param('id') id: string,
        @Language() lang: AppLanguage,
    ) {
        return this.phaseService.deletePhase(id, lang);
    }
}
