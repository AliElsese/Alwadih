import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsMongoId, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateLessonDto {
    @ApiProperty({ description: 'Arabic lesson name (unique within unit).', example: 'الدرس الأول: الحروف الحلقية' })
    @IsString({ message: 'Arabic lesson name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic lesson name is required.' })
    nameAr: string;

    @ApiProperty({ description: 'English lesson name (unique within unit).', example: 'Lesson 1: Throat Letters' })
    @IsString({ message: 'English lesson name must be a valid string.' })
    @IsNotEmpty({ message: 'English lesson name is required.' })
    nameEn: string;

    @ApiProperty({ description: 'Total number of days in this lesson (minimum 1).', example: 3, minimum: 1 })
    @IsInt({ message: 'Days must be an integer.' })
    @Min(1, { message: 'Days must be at least 1.' })
    days: number;

    @ApiProperty({ description: 'Parent Unit MongoDB ObjectId.', example: '674123abc456def789012345' })
    @IsMongoId({ message: 'Unit ID must be a valid MongoDB ObjectId.' })
    @IsNotEmpty({ message: 'Unit ID is required.' })
    unitId: string;

    @ApiProperty({ description: 'Display order of the lesson inside its unit (starts at 1).', example: 1, minimum: 1 })
    @IsInt({ message: 'Order must be an integer.' })
    @Min(1, { message: 'Order must be at least 1.' })
    order: number;
}