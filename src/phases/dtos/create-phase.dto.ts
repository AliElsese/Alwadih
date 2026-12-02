import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsMongoId, IsNotEmpty, IsString } from 'class-validator';
import { PhaseType } from '../enums/phase.enum.js';

export class CreatePhaseDto {
    @ApiProperty({ description: 'Phase type (unique per day).', enum: PhaseType, example: PhaseType.LEARNING })
    @IsEnum(PhaseType, {
        message: `Phase type must be one of: ${Object.values(PhaseType).join(', ')}.`,
    })
    @IsNotEmpty({ message: 'Phase type is required.' })
    type: PhaseType;

    @ApiProperty({ description: 'Arabic description of the phase.', example: 'الشرح النظري للحروف' })
    @IsString({ message: 'Arabic description must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic description is required.' })
    descriptionAr: string;

    @ApiProperty({ description: 'English description of the phase.', example: 'Theoretical explanation of letters' })
    @IsString({ message: 'English description must be a valid string.' })
    @IsNotEmpty({ message: 'English description is required.' })
    descriptionEn: string;

    @ApiProperty({ description: 'Parent Day MongoDB ObjectId.', example: '674123abc456def789012345' })
    @IsMongoId({ message: 'Day ID must be a valid MongoDB ObjectId.' })
    @IsNotEmpty({ message: 'Day ID is required.' })
    dayId: string;
}
