import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDefined, IsEnum, IsInt, IsMongoId, IsNotEmpty, IsObject, IsOptional, IsString, Min } from 'class-validator';
import { PhaseType } from '../../days/enums/phase-type.enum.js';
import { StepLayoutType } from '../enums/step.enum.js';

export class CreateStepDto {
    @ApiProperty({ description: 'Arabic banner/instruction description for the step.', example: 'استمع للحروف الحلقية' })
    @IsString({ message: 'Arabic description must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic description is required.' })
    descriptionAr: string;

    @ApiProperty({ description: 'English banner/instruction description for the step.', example: 'Listen to the throat letters' })
    @IsString({ message: 'English description must be a valid string.' })
    @IsNotEmpty({ message: 'English description is required.' })
    descriptionEn: string;

    @ApiProperty({ description: 'Step category/type identifier.', example: 'letter-recognition' })
    @IsString({ message: 'Step type must be a valid string.' })
    @IsNotEmpty({ message: 'Step type is required.' })
    type: string;

    @ApiPropertyOptional({ description: 'Optional Arabic tab label (e.g. الكلمات / الجُمل).', example: 'الكلمات' })
    @IsOptional()
    @IsString({ message: 'Arabic tab name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic tab name cannot be empty.' })
    tabNameAr?: string;

    @ApiPropertyOptional({ description: 'Optional English tab label (e.g. Words / Sentences).', example: 'Words' })
    @IsOptional()
    @IsString({ message: 'English tab name must be a valid string.' })
    @IsNotEmpty({ message: 'English tab name cannot be empty.' })
    tabNameEn?: string;

    @ApiProperty({
        description: 'UI layout template type. Determines the required structure of `data`. See `GET /steps/layout-samples`.',
        enum: StepLayoutType,
        example: StepLayoutType.GRID_4,
    })
    @IsEnum(StepLayoutType, {
        message: `Layout type must be one of: ${Object.values(StepLayoutType).join(', ')}.`,
    })
    @IsNotEmpty({ message: 'Layout type is required.' })
    layoutType: StepLayoutType;

    @ApiProperty({
        description: 'Layout-specific JSON payload validated against `layoutType`.',
        type: 'object',
        additionalProperties: true,
        example: {
            items: [
                { text: 'ء', audioUrl: 'https://cdn.alwadih.com/audio/letters/hamza.mp3' },
                { text: 'هـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/ha.mp3' },
            ],
        },
    })
    @IsDefined({ message: 'Data is required.' })
    @IsObject({ message: 'Data must be a valid object.' })
    data: Record<string, unknown>;

    @ApiProperty({ description: 'Parent Day MongoDB ObjectId.', example: '674123abc456def789012348' })
    @IsMongoId({ message: 'Day ID must be a valid MongoDB ObjectId.' })
    @IsNotEmpty({ message: 'Day ID is required.' })
    dayId: string;

    @ApiProperty({
        description: 'Phase of the day this step belongs to (must be included in the parent Day dayPhases).',
        enum: PhaseType,
        example: PhaseType.LEARNING,
    })
    @IsEnum(PhaseType, { message: 'Phase type must be LEARNING, EXAMPLES, or TRAINING.' })
    @IsNotEmpty({ message: 'Phase type is required.' })
    phaseType: PhaseType;

    @ApiProperty({ description: 'Display order of the step inside its day (starts at 1).', example: 1, minimum: 1 })
    @IsInt({ message: 'Order must be an integer.' })
    @Min(1, { message: 'Order must be at least 1.' })
    order: number;
}
