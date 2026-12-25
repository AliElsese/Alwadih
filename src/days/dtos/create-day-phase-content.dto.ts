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
import { StepLayoutType } from '../../steps/enums/step.enum.js';
import { IsArabicText, IsEnglishText } from '../../common/validators/language-text.validator.js';

export class DayPhaseStepItemDto {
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
                        variant: 'DESCRIPTION_ONLY',
                        descriptionAr: 'قاعدة الكسر - الحروف الهجائية بحركة الكسر',
                        descriptionEn: 'Kasrah Rule - Arabic Alphabet with Kasrah',
                    },
                },
                {
                    layoutType: 'GRID-5',
                    data: {
                        title: 'قاعدة الكسر',
                        items: [
                            { text: 'إِ', audioUrl: 'https://media.alwadih.org/audio/letters/alef.mp3' },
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

export class CreateDayPhaseContentDto {
    @ApiProperty({
        description: 'Ordered list of steps to append to this phase of the day.',
        type: [DayPhaseStepItemDto],
    })
    @Transform(({ value }) => {
        if (typeof value === 'string') {
            try {
                const parsed = JSON.parse(value);
                return Array.isArray(parsed) ? plainToInstance(DayPhaseStepItemDto, parsed) : parsed;
            } catch {
                return value;
            }
        }
        return value;
    })
    @IsArray({ message: 'steps must be an array.' })
    @ArrayNotEmpty({ message: 'steps must contain at least one step.' })
    @ValidateNested({ each: true })
    @Type(() => DayPhaseStepItemDto)
    steps: DayPhaseStepItemDto[];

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
