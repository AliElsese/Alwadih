import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateUnitDto {
    @ApiPropertyOptional({ description: 'Updated Arabic name.', example: 'مخارج الحروف - معدل' })
    @IsOptional()
    @IsString({ message: 'Arabic name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic name cannot be empty.' })
    nameAr?: string;

    @ApiPropertyOptional({ description: 'Updated English name.', example: 'Articulation Points - Updated' })
    @IsOptional()
    @IsString({ message: 'English name must be a valid string.' })
    @IsNotEmpty({ message: 'English name cannot be empty.' })
    nameEn?: string;

    @ApiPropertyOptional({ description: 'Updated Arabic label.', example: 'الوحدة الأولى - معدل' })
    @IsOptional()
    @IsString({ message: 'Arabic label must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic label cannot be empty.' })
    labelAr?: string;

    @ApiPropertyOptional({ description: 'Updated English label.', example: 'Unit 1 - Updated' })
    @IsOptional()
    @IsString({ message: 'English label must be a valid string.' })
    @IsNotEmpty({ message: 'English label cannot be empty.' })
    labelEn?: string;

    @ApiPropertyOptional({ description: 'Move unit to another Part ObjectId.', example: '674123abc456def789012345' })
    @IsOptional()
    @IsMongoId({ message: 'Part ID must be a valid MongoDB ObjectId.' })
    partId?: string;

    @ApiPropertyOptional({ description: 'Publish or unpublish the unit.', example: false })
    @IsOptional()
    @IsBoolean({ message: 'isPublished must be a boolean value.' })
    isPublished?: boolean;
}