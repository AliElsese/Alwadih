import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateUnitDto {
    @ApiProperty({ description: 'Arabic name of the unit.', example: 'مخارج الحروف' })
    @IsString({ message: 'Arabic name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic name is required.' })
    nameAr: string;

    @ApiProperty({ description: 'English name of the unit.', example: 'Articulation Points' })
    @IsString({ message: 'English name must be a valid string.' })
    @IsNotEmpty({ message: 'English name is required.' })
    nameEn: string;

    @ApiProperty({ description: 'Arabic display label of the unit (unique within the part).', example: 'الوحدة الأولى' })
    @IsString({ message: 'Arabic label must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic label is required.' })
    labelAr: string;

    @ApiProperty({ description: 'English display label of the unit (unique within the part).', example: 'Unit 1' })
    @IsString({ message: 'English label must be a valid string.' })
    @IsNotEmpty({ message: 'English label is required.' })
    labelEn: string;

    @ApiProperty({ description: 'Parent Part MongoDB ObjectId.', example: '674123abc456def789012345' })
    @IsMongoId({ message: 'Part ID must be a valid MongoDB ObjectId.' })
    @IsNotEmpty({ message: 'Part ID is required.' })
    partId: string;

    @ApiPropertyOptional({
        description: 'Whether this unit is published in the user learning journey (defaults to `true`).',
        example: true,
        default: true,
    })
    @IsOptional()
    @IsBoolean({ message: 'isPublished must be a boolean value.' })
    isPublished?: boolean;
}