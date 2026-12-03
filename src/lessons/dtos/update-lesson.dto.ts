import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsMongoId, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class UpdateLessonDto {
    @ApiPropertyOptional({ description: 'Updated Arabic lesson name.', example: 'الدرس الأول - معدل' })
    @IsOptional()
    @IsString({ message: 'Arabic lesson name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic lesson name cannot be empty.' })
    nameAr?: string;

    @ApiPropertyOptional({ description: 'Updated English lesson name.', example: 'Lesson 1 - Updated' })
    @IsOptional()
    @IsString({ message: 'English lesson name must be a valid string.' })
    @IsNotEmpty({ message: 'English lesson name cannot be empty.' })
    nameEn?: string;

    @ApiPropertyOptional({ description: 'Updated number of days (minimum 1).', example: 4, minimum: 1 })
    @IsOptional()
    @IsInt({ message: 'Days must be an integer.' })
    @Min(1, { message: 'Days must be at least 1.' })
    days?: number;

    @ApiPropertyOptional({ description: 'Move lesson to another Unit ObjectId.', example: '674123abc456def789012345' })
    @IsOptional()
    @IsMongoId({ message: 'Unit ID must be a valid MongoDB ObjectId.' })
    unitId?: string;

    @ApiPropertyOptional({ description: 'Updated display order of the lesson (starts at 1).', example: 2, minimum: 1 })
    @IsOptional()
    @IsInt({ message: 'Order must be an integer.' })
    @Min(1, { message: 'Order must be at least 1.' })
    order?: number;
}