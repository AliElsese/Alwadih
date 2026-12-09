import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDefined, IsEnum, IsInt, IsMongoId, IsNotEmpty, IsObject, IsOptional, IsString, Min } from 'class-validator';
import { PhaseType } from '../../days/enums/phase-type.enum.js';
import { StepLayoutType } from '../enums/step.enum.js';

export class UpdateStepDto {
    @ApiPropertyOptional({ description: 'Updated Arabic description.', example: 'وصف محدث' })
    @IsOptional()
    @IsString({ message: 'Arabic description must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic description cannot be empty.' })
    descriptionAr?: string;

    @ApiPropertyOptional({ description: 'Updated English description.', example: 'Updated description' })
    @IsOptional()
    @IsString({ message: 'English description must be a valid string.' })
    @IsNotEmpty({ message: 'English description cannot be empty.' })
    descriptionEn?: string;

    @ApiPropertyOptional({ description: 'Updated step type.', example: 'letter-recognition' })
    @IsOptional()
    @IsString({ message: 'Step type must be a valid string.' })
    @IsNotEmpty({ message: 'Step type cannot be empty.' })
    type?: string;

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

    @ApiPropertyOptional({ description: 'Updated UI layout type.', enum: StepLayoutType, example: StepLayoutType.GRID_4 })
    @IsOptional()
    @IsEnum(StepLayoutType, {
        message: `Layout type must be one of: ${Object.values(StepLayoutType).join(', ')}.`,
    })
    layoutType?: StepLayoutType;

    @ApiPropertyOptional({
        description: 'Updated layout-specific JSON payload (validated against effective `layoutType`).',
        type: 'object',
        additionalProperties: true,
        example: {
            items: [{ text: 'ء', audioUrl: 'https://cdn.alwadih.com/audio/letters/hamza.mp3' }],
        },
    })
    @IsOptional()
    @IsDefined({ message: 'Data is required.' })
    @IsObject({ message: 'Data must be a valid object.' })
    data?: Record<string, unknown>;

    @ApiPropertyOptional({ description: 'Move step to another Day ObjectId.', example: '674123abc456def789012348' })
    @IsOptional()
    @IsMongoId({ message: 'Day ID must be a valid MongoDB ObjectId.' })
    dayId?: string;

    @ApiPropertyOptional({
        description: 'Updated phase of the day this step belongs to.',
        enum: PhaseType,
        example: PhaseType.EXAMPLES,
    })
    @IsOptional()
    @IsEnum(PhaseType, { message: 'Phase type must be LEARNING, EXAMPLES, or TRAINING.' })
    phaseType?: PhaseType;

    @ApiPropertyOptional({ description: 'Updated display order of the step (starts at 1).', example: 2, minimum: 1 })
    @IsOptional()
    @IsInt({ message: 'Order must be an integer.' })
    @Min(1, { message: 'Order must be at least 1.' })
    order?: number;
}
