import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { StepService } from '../services/step.service.js';
import { stepLayoutSamples } from '../layouts/step-layout.samples.js';
import { CreateStepDto } from '../dtos/create-step.dto.js';
import { UpdateStepDto } from '../dtos/update-step.dto.js';
import { GetStepsQueryDto } from '../dtos/get-steps-query.dto.js';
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

@ApiTags('Admin - Steps')
@ApiLanguageHeader()
@ApiAdminAuth()
@Roles(UserRole.ADMIN)
@UseGuards(RolesGuard)
@Controller('steps')
export class StepController {
    constructor(private readonly stepService: StepService) { }

    @Post()
    @ApiOperation({
        summary: 'Create a new step',
        description: 'Creates an interactive learning step linked directly to a Day and one of its `dayPhases` (`LEARNING`, `EXAMPLES`, `TRAINING`). Validates `layoutType` against the Day pattern and validates `data` against `layoutType`.',
    })
    @ApiResponse({
        status: 201,
        description: 'Step created successfully.',
        schema: {
            example: {
                message: 'Step created successfully.',
                step: {
                    id: '674123abc456def789012350',
                    descriptionAr: 'استمع للحروف الحلقية',
                    descriptionEn: 'Listen to the throat letters',
                    type: 'letter-recognition',
                    layoutType: 'GRID-4',
                    data: {
                        items: [{ text: 'ء', audioUrl: 'https://cdn.alwadih.com/audio/letters/hamza.mp3' }],
                    },
                    dayId: '674123abc456def789012348',
                    phaseType: 'LEARNING',
                    order: 1,
                },
            },
        },
    })
    @ApiValidationErrorResponse(['Step data does not match the required layoutType schema.'])
    @ApiErrorResponse(404, 'Parent day not found.', 'Day not found.', 'Not Found')
    @ApiErrorResponse(409, 'Step order already exists in this day.', 'A step with this order already exists in this day.', 'Conflict')
    async createStep(
        @Body() createStepDto: CreateStepDto,
        @Language() lang: AppLanguage,
    ) {
        return this.stepService.createStep(createStepDto, lang);
    }

    @Get()
    @ApiOperation({ summary: 'Get all steps', description: 'Retrieves all steps sorted by `order`, optionally filtered by `dayId` and/or `phaseType`.' })
    @ApiResponse({
        status: 200,
        description: 'Steps retrieved successfully.',
        schema: {
            example: {
                message: 'Steps retrieved successfully.',
                count: 1,
                steps: [
                    {
                        id: '674123abc456def789012350',
                        descriptionAr: 'استمع للحروف الحلقية',
                        descriptionEn: 'Listen to the throat letters',
                        type: 'letter-recognition',
                        layoutType: 'GRID-4',
                        data: { items: [{ text: 'ء', audioUrl: 'https://cdn.alwadih.com/audio/letters/hamza.mp3' }] },
                        dayId: '674123abc456def789012348',
                        phaseType: 'LEARNING',
                        order: 1,
                    },
                ],
            },
        },
    })
    @ApiValidationErrorResponse(['Day ID must be a valid MongoDB ObjectId.'])
    @ApiErrorResponse(404, 'Filtered Day ID not found.', 'Day not found.', 'Not Found')
    async getAllSteps(
        @Query() query: GetStepsQueryDto,
        @Language() lang: AppLanguage,
    ) {
        return this.stepService.getAllSteps(query, lang);
    }

    @Get('layout-samples')
    @ApiOperation({
        summary: 'Get sample payloads for all step layout types',
        description: 'Returns example `data` structures for all 9 supported `StepLayoutType` values.',
    })
    @ApiResponse({
        status: 200,
        description: 'Layout samples retrieved successfully.',
        schema: {
            example: {
                message: 'Step layout samples retrieved successfully.',
                samples: stepLayoutSamples,
            },
        },
    })
    getLayoutSamples() {
        return {
            message: 'Step layout samples retrieved successfully.',
            samples: stepLayoutSamples,
        };
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get step by ID' })
    @ApiParam({ name: 'id', description: 'Step MongoDB ObjectId', example: '674123abc456def789012350' })
    @ApiResponse({
        status: 200,
        description: 'Step retrieved successfully.',
        schema: {
            example: {
                message: 'Step retrieved successfully.',
                step: {
                    id: '674123abc456def789012350',
                    descriptionAr: 'استمع للحروف الحلقية',
                    descriptionEn: 'Listen to the throat letters',
                    type: 'letter-recognition',
                    layoutType: 'GRID-4',
                    data: { items: [{ text: 'ء', audioUrl: 'https://cdn.alwadih.com/audio/letters/hamza.mp3' }] },
                    dayId: '674123abc456def789012348',
                    phaseType: 'LEARNING',
                    order: 1,
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid step ID.', 'Invalid step ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Step not found.', 'Step not found.', 'Not Found')
    async getStepById(
        @Param('id') id: string,
        @Language() lang: AppLanguage,
    ) {
        return this.stepService.getStepById(id, lang);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update step by ID' })
    @ApiParam({ name: 'id', description: 'Step MongoDB ObjectId', example: '674123abc456def789012350' })
    @ApiResponse({
        status: 200,
        description: 'Step updated successfully.',
        schema: {
            example: {
                message: 'Step updated successfully.',
                step: {
                    id: '674123abc456def789012350',
                    descriptionAr: 'وصف محدث',
                    descriptionEn: 'Updated description',
                    layoutType: 'GRID-4',
                    dayId: '674123abc456def789012348',
                    phaseType: 'EXAMPLES',
                    order: 2,
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid step ID or invalid layout data.', 'Invalid step ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Step or target day not found.', 'Step not found.', 'Not Found')
    @ApiErrorResponse(409, 'Step order already exists in this day.', 'A step with this order already exists in this day.', 'Conflict')
    async updateStep(
        @Param('id') id: string,
        @Body() updateStepDto: UpdateStepDto,
        @Language() lang: AppLanguage,
    ) {
        return this.stepService.updateStep(id, updateStepDto, lang);
    }

    @Delete(':id')
    @ApiOperation({
        summary: 'Delete step by ID',
        description: 'Deletes a step and removes its references from user progress.',
    })
    @ApiParam({ name: 'id', description: 'Step MongoDB ObjectId', example: '674123abc456def789012350' })
    @ApiResponse({
        status: 200,
        description: 'Step deleted successfully.',
        schema: {
            example: {
                message: 'Step deleted successfully.',
                step: {
                    id: '674123abc456def789012350',
                    descriptionAr: 'استمع للحروف الحلقية',
                    descriptionEn: 'Listen to the throat letters',
                    dayId: '674123abc456def789012348',
                    phaseType: 'LEARNING',
                    order: 1,
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Invalid step ID.', 'Invalid step ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Step not found.', 'Step not found.', 'Not Found')
    async deleteStep(
        @Param('id') id: string,
        @Language() lang: AppLanguage,
    ) {
        return this.stepService.deleteStep(id, lang);
    }
}
