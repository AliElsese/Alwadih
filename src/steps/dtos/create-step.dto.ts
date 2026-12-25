import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsDefined, IsEnum, IsInt, IsMongoId, IsNotEmpty, IsObject, IsOptional, IsString, Min } from 'class-validator';
import { PhaseType } from '../../days/enums/phase-type.enum.js';
import { StepLayoutType } from '../enums/step.enum.js';
import { IsArabicText, IsEnglishText } from '../../common/validators/language-text.validator.js';

export class CreateStepDto {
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

    @ApiProperty({
        description: 'UI layout template type. Determines the required structure of `data`. See `GET /steps/layout-samples`.',
        enum: StepLayoutType,
        example: StepLayoutType.BLOCKS,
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
                        items: [{ text: 'إِ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' }],
                    },
                },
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

    @ApiPropertyOptional({
        description: 'Display order of the step inside its day (starts at 1). Omit to auto-increment; if already taken, shifts existing steps down.',
        example: 1,
        minimum: 1,
    })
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
