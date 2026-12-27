import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type, plainToInstance } from 'class-transformer';
import {
    IsArray,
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
import { PhaseType } from '../enums/phase-type.enum.js';
import { StepLayoutType } from '../../steps/enums/step.enum.js';
import { IsArabicText, IsEnglishText } from '../../common/validators/language-text.validator.js';

export class UpdateDayContentStepItemDto {
    @ApiPropertyOptional({
        description: 'Existing Step MongoDB ObjectId to update in-place. Omit to create a new Step.',
        example: '674123abc456def789012350',
    })
    @IsOptional()
    @IsMongoId({ message: 'Step id must be a valid MongoDB ObjectId when provided.' })
    id?: string;

    @ApiProperty({
        description: 'Phase of the day this step belongs to (must be enabled in the day\'s `dayPhases`).',
        enum: PhaseType,
        example: PhaseType.LEARNING,
    })
    @IsEnum(PhaseType, { message: 'phaseType must be one of: LEARNING, EXAMPLES, TRAINING.' })
    @IsNotEmpty({ message: 'phaseType is required.' })
    phaseType: PhaseType;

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
        description: 'Optional Arabic tab label (Arabic text only, e.g. `الكلمات` / `الجُمل`). Send empty string or omit to clear.',
        example: 'الكلمات',
    })
    @IsOptional()
    @IsString({ message: 'tabNameAr must be a string.' })
    @ValidateIf((o: UpdateDayContentStepItemDto) => o.tabNameAr !== undefined && o.tabNameAr !== '')
    @IsArabicText({ message: 'tabNameAr must contain Arabic text only.' })
    tabNameAr?: string;

    @ApiPropertyOptional({
        description: 'Optional English tab label (English text only, e.g. `Words` / `Sentences`). Send empty string or omit to clear.',
        example: 'Words',
    })
    @IsOptional()
    @IsString({ message: 'tabNameEn must be a string.' })
    @ValidateIf((o: UpdateDayContentStepItemDto) => o.tabNameEn !== undefined && o.tabNameEn !== '')
    @IsEnglishText({ message: 'tabNameEn must contain English text only.' })
    tabNameEn?: string;

    @ApiPropertyOptional({
        description: 'Global 1-based display order of the step within the day. Omit to auto-increment; must be unique within the day if provided.',
        example: 1,
        minimum: 1,
    })
    @IsOptional()
    @IsInt({ message: 'order must be an integer.' })
    @Min(1, { message: 'order must be at least 1.' })
    order?: number;

    @ApiProperty({
        description: 'Structured step payload containing `blocks: [{ layoutType, data }]`.',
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

export class UpdateDayContentDto {
    @ApiProperty({
        description: 'Complete ordered list of steps for the day. Existing steps matching `id` are updated in-place, steps without `id` are inserted, and previously saved steps omitted from this list are deleted.',
        type: [UpdateDayContentStepItemDto],
    })
    @Transform(({ value }) => {
        if (typeof value === 'string') {
            try {
                const parsed = JSON.parse(value);
                return Array.isArray(parsed) ? plainToInstance(UpdateDayContentStepItemDto, parsed) : parsed;
            } catch {
                return value;
            }
        }
        return value;
    })
    @IsArray({ message: 'steps must be an array.' })
    @ValidateNested({ each: true })
    @Type(() => UpdateDayContentStepItemDto)
    steps: UpdateDayContentStepItemDto[];
}
