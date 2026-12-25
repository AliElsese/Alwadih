import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type, plainToInstance } from 'class-transformer';
import {
    ArrayNotEmpty,
    IsArray,
    IsBoolean,
    IsDefined,
    IsEnum,
    IsInt,
    IsNotEmpty,
    IsObject,
    IsOptional,
    IsString,
    Min,
    ValidateNested,
} from 'class-validator';
import { PhaseType } from '../enums/phase-type.enum.js';
import { StepLayoutType } from '../../steps/enums/step.enum.js';
import { IsArabicText, IsEnglishText } from '../../common/validators/language-text.validator.js';

export class DayContentStepItemDto {
    @ApiProperty({
        description: 'Phase of the day this step belongs to (must be enabled in the Day dayPhases).',
        enum: PhaseType,
        example: PhaseType.LEARNING,
    })
    @IsEnum(PhaseType, { message: 'Phase type must be LEARNING, EXAMPLES, or TRAINING.' })
    @IsNotEmpty({ message: 'Phase type is required.' })
    phaseType: PhaseType;

    @ApiPropertyOptional({
        description: 'Top-level layout type (defaults to BLOCKS).',
        enum: StepLayoutType,
        default: StepLayoutType.BLOCKS,
        example: StepLayoutType.BLOCKS,
    })
    @IsOptional()
    @IsEnum(StepLayoutType, {
        message: `Layout type must be one of: ${Object.values(StepLayoutType).join(', ')}.`,
    })
    layoutType?: StepLayoutType;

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

    @ApiPropertyOptional({
        description: 'Display order of the step inside this day (starts at 1). Omit to auto-increment; if already taken, shifts existing steps down.',
        example: 1,
        minimum: 1,
    })
    @IsOptional()
    @IsInt({ message: 'Order must be an integer.' })
    @Min(1, { message: 'Order must be at least 1.' })
    order?: number;

    @ApiPropertyOptional({
        description: 'Set to `true` to confirm an out-of-sequence `order` for this step after receiving an `ORDER_GAP_WARNING`.',
        example: false,
    })
    @IsOptional()
    @IsBoolean({ message: 'confirmOrder must be a boolean value.' })
    confirmOrder?: boolean;

    @ApiProperty({
        description: 'Layout-specific JSON payload (for BLOCKS: `{ blocks: [{ layoutType, data }] }`).',
        type: 'object',
        additionalProperties: true,
        example: {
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
    })
    @IsDefined({ message: 'Data is required.' })
    @IsObject({ message: 'Data must be a valid object.' })
    data: Record<string, unknown>;
}

export class CreateDayContentDto {
    @ApiProperty({
        description: 'Ordered list of steps to add as the content of this day.',
        type: [DayContentStepItemDto],
    })
    @Transform(({ value }) => {
        if (typeof value === 'string') {
            try {
                const parsed = JSON.parse(value);
                return Array.isArray(parsed) ? plainToInstance(DayContentStepItemDto, parsed) : parsed;
            } catch {
                return value;
            }
        }
        return value;
    })
    @IsArray({ message: 'steps must be an array.' })
    @ArrayNotEmpty({ message: 'steps must contain at least one step.' })
    @ValidateNested({ each: true })
    @Type(() => DayContentStepItemDto)
    steps: DayContentStepItemDto[];

    @ApiPropertyOptional({
        description: 'Set to `true` to confirm out-of-sequence step orders in this batch after receiving an `ORDER_GAP_WARNING`.',
        example: false,
    })
    @Transform(({ value }) => {
        if (value === 'true') return true;
        if (value === 'false') return false;
        return value;
    })
    @IsOptional()
    @IsBoolean({ message: 'confirmOrder must be a boolean value.' })
    confirmOrder?: boolean;
}
