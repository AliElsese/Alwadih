import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { PhaseType } from '../enums/phase.enum.js';

export class UpdatePhaseDto {
    @ApiPropertyOptional({ description: 'Updated phase type.', enum: PhaseType, example: PhaseType.EXAMPLES })
    @IsOptional()
    @IsEnum(PhaseType, {
        message: `Phase type must be one of: ${Object.values(PhaseType).join(', ')}.`,
    })
    type?: PhaseType;

    @ApiPropertyOptional({ description: 'Updated Arabic description.', example: 'أمثلة تطبيقية' })
    @IsOptional()
    @IsString({ message: 'Arabic description must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic description cannot be empty.' })
    descriptionAr?: string;

    @ApiPropertyOptional({ description: 'Updated English description.', example: 'Practical examples' })
    @IsOptional()
    @IsString({ message: 'English description must be a valid string.' })
    @IsNotEmpty({ message: 'English description cannot be empty.' })
    descriptionEn?: string;

    @ApiPropertyOptional({ description: 'Move phase to another Day ObjectId.', example: '674123abc456def789012345' })
    @IsOptional()
    @IsMongoId({ message: 'Day ID must be a valid MongoDB ObjectId.' })
    dayId?: string;
}
