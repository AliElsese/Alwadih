import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type, plainToInstance } from 'class-transformer';
import {
    IsArray,
    IsBoolean,
    IsEnum,
    IsInt,
    IsMongoId,
    IsNotEmpty,
    IsObject,
    IsOptional,
    IsString,
    Min,
    ValidateIf,
    ValidateNested,
} from 'class-validator';
import { StepLayoutType } from '../../steps/enums/step.enum.js';
import { IsArabicText, IsEnglishText } from '../../common/validators/language-text.validator.js';

export class UpdateDayPhaseStepItemDto {
    @ApiPropertyOptional({
        description: 'Existing Step MongoDB ObjectId (within this phase) to update in-place. Omit to create a new Step in this phase.',
        example: '674123abc456def789012350',
    })
    @IsOptional()
    @IsMongoId({ message: 'Step id must be a valid MongoDB ObjectId when provided.' })
    id?: string;

    @ApiPropertyOptional({
        description: 'Step layout type (defaults to `BLOCKS`).',
        enum: StepLayoutType,
        default: StepLayoutType.BLOCKS,
        example: StepLayoutType.BLOCKS,
    })
    @IsOptional()
    @IsEnum(StepLayoutType, { message: 'layoutType must be a valid StepLayoutType.' })
    layoutType?: StepLayoutType;

    @ApiPropertyOptional({
        description: 'Optional Arabic tab label (Arabic text and Arabic digits only, e.g. `الكلمات` / `الجُمل`). Send empty string or omit to clear.',
        example: 'الكلمات',
    })
    @IsOptional()
    @IsString({ message: 'tabNameAr must be a string.' })
    @ValidateIf((o: UpdateDayPhaseStepItemDto) => o.tabNameAr !== undefined && o.tabNameAr !== '')
    @IsArabicText({ message: 'tabNameAr must contain Arabic text and Arabic digits only.' })
    tabNameAr?: string;

    @ApiPropertyOptional({
        description: 'Optional English tab label (English text and English digits only, e.g. `Words` / `Sentences`). Send empty string or omit to clear.',
        example: 'Words',
    })
    @IsOptional()
    @IsString({ message: 'tabNameEn must be a string.' })
    @ValidateIf((o: UpdateDayPhaseStepItemDto) => o.tabNameEn !== undefined && o.tabNameEn !== '')
    @IsEnglishText({ message: 'tabNameEn must contain English text and English digits only.' })
    tabNameEn?: string;

    @ApiPropertyOptional({
        description: 'Global 1-based display order of the step within the day. Omit to auto-increment; if taken by another step, shifts colliding steps down.',
        example: 1,
        minimum: 1,
    })
    @IsOptional()
    @IsInt({ message: 'order must be an integer.' })
    @Min(1, { message: 'order must be at least 1.' })
    order?: number;

    @ApiPropertyOptional({
        description: 'Set to `true` to confirm an out-of-sequence `order` for this step after receiving an `ORDER_GAP_WARNING`.',
        example: false,
    })
    @IsOptional()
    @IsBoolean({ message: 'confirmOrder must be a boolean value.' })
    confirmOrder?: boolean;

    @ApiProperty({
        description: 'Structured step payload containing `blocks: [{ layoutType, data }]`.',
        type: 'object',
        additionalProperties: true,
        example: {
            blocks: [
                {
                    layoutType: 'BANNER',
                    data: {
                        type: 'INFO',
                        variant: 'DESCRIPTION_ONLY',
                        descriptionAr: 'اقرأ الأمثلة التالية',
                        descriptionEn: 'Read the following examples',
                    },
                },
            ],
        },
    })
    @IsObject({ message: 'data must be a JSON object.' })
    @IsNotEmpty({ message: 'data is required.' })
    data: Record<string, unknown>;
}

export class UpdateDayPhaseContentDto {
    @ApiProperty({
        description:
            'Complete ordered list of steps for this phase. Existing steps in this phase matching `id` are updated in-place, steps without `id` are inserted, and previously saved steps in this phase omitted from the list are deleted. Steps in other phases are preserved.',
        type: [UpdateDayPhaseStepItemDto],
    })
    @Transform(({ value }) => {
        if (typeof value === 'string') {
            try {
                const parsed = JSON.parse(value);
                return Array.isArray(parsed) ? plainToInstance(UpdateDayPhaseStepItemDto, parsed) : parsed;
            } catch {
                return value;
            }
        }
        return value;
    })
    @IsArray({ message: 'steps must be an array.' })
    @ValidateNested({ each: true })
    @Type(() => UpdateDayPhaseStepItemDto)
    steps: UpdateDayPhaseStepItemDto[];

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
