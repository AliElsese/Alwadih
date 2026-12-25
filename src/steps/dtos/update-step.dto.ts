import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsDefined, IsEnum, IsInt, IsMongoId, IsNotEmpty, IsObject, IsOptional, IsString, Min } from 'class-validator';
import { PhaseType } from '../../days/enums/phase-type.enum.js';
import { StepLayoutType } from '../enums/step.enum.js';
import { IsArabicText, IsEnglishText } from '../../common/validators/language-text.validator.js';

export class UpdateStepDto {
    @ApiPropertyOptional({ description: 'Optional Arabic tab label (Arabic text and Arabic digits only, e.g. الكلمات / الجُمل).', example: 'الكلمات' })
    @IsOptional()
    @IsString({ message: 'Arabic tab name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic tab name cannot be empty.' })
    @IsArabicText({ message: 'Arabic tab name must contain Arabic text and Arabic digits only.' })
    tabNameAr?: string;

    @ApiPropertyOptional({ description: 'Optional English tab label (English text and English digits only, e.g. Words / Sentences).', example: 'Words' })
    @IsOptional()
    @IsString({ message: 'English tab name must be a valid string.' })
    @IsNotEmpty({ message: 'English tab name cannot be empty.' })
    @IsEnglishText({ message: 'English tab name must contain English text and English digits only.' })
    tabNameEn?: string;

    @ApiPropertyOptional({ description: 'Updated UI layout type.', enum: StepLayoutType, example: StepLayoutType.BLOCKS })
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
            blocks: [
                {
                    layoutType: 'GRID-4',
                    data: { items: [{ text: 'ء', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' }] },
                },
            ],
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

    @ApiPropertyOptional({ description: 'Updated display order of the step (starts at 1). Shifts sibling steps automatically.', example: 2, minimum: 1 })
    @IsOptional()
    @IsInt({ message: 'Order must be an integer.' })
    @Min(1, { message: 'Order must be at least 1.' })
    order?: number;

    @ApiPropertyOptional({
        description: 'Set to `true` to confirm an out-of-sequence `order` after receiving an `ORDER_GAP_WARNING`.',
        example: false,
    })
    @IsOptional()
    @IsBoolean({ message: 'confirmOrder must be a boolean value.' })
    confirmOrder?: boolean;
}
