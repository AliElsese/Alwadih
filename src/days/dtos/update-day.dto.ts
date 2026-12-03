import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsMongoId, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class UpdateDayDto {
    @ApiPropertyOptional({ description: 'Updated Arabic day name.', example: 'اليوم الأول - معدل' })
    @IsOptional()
    @IsString({ message: 'Arabic day name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic day name cannot be empty.' })
    nameAr?: string;

    @ApiPropertyOptional({ description: 'Updated English day name.', example: 'Day 1 - Updated' })
    @IsOptional()
    @IsString({ message: 'English day name must be a valid string.' })
    @IsNotEmpty({ message: 'English day name cannot be empty.' })
    nameEn?: string;

    @ApiPropertyOptional({ description: 'Updated Arabic hint.', example: 'تلميح محدث' })
    @IsOptional()
    @IsString({ message: 'Arabic hint must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic hint cannot be empty.' })
    hintAr?: string;

    @ApiPropertyOptional({ description: 'Updated English hint.', example: 'Updated hint' })
    @IsOptional()
    @IsString({ message: 'English hint must be a valid string.' })
    @IsNotEmpty({ message: 'English hint cannot be empty.' })
    hintEn?: string;

    @ApiPropertyOptional({ description: 'Updated Arabic header text.', example: 'عنوان محدث' })
    @IsOptional()
    @IsString({ message: 'Arabic header text must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic header text cannot be empty.' })
    headerTextAr?: string;

    @ApiPropertyOptional({ description: 'Updated English header text.', example: 'Updated header' })
    @IsOptional()
    @IsString({ message: 'English header text must be a valid string.' })
    @IsNotEmpty({ message: 'English header text cannot be empty.' })
    headerTextEn?: string;

    @ApiPropertyOptional({ description: 'Updated day learning purpose.', example: 'Updated purpose' })
    @IsOptional()
    @IsString({ message: 'Purpose must be a valid string.' })
    @IsNotEmpty({ message: 'Purpose cannot be empty.' })
    purpose?: string;

    @ApiPropertyOptional({ description: 'Updated expected duration in minutes.', example: 20, minimum: 1 })
    @IsOptional()
    @IsInt({ message: 'Expected time in minutes must be an integer.' })
    @Min(1, { message: 'Expected time in minutes must be at least 1.' })
    expectedTime?: number;

    @ApiPropertyOptional({ description: 'Move day to another Lesson ObjectId.', example: '674123abc456def789012345' })
    @IsOptional()
    @IsMongoId({ message: 'Lesson ID must be a valid MongoDB ObjectId.' })
    lessonId?: string;

    @ApiPropertyOptional({ description: 'Updated display order of the day (starts at 1).', example: 2, minimum: 1 })
    @IsOptional()
    @IsInt({ message: 'Order must be an integer.' })
    @Min(1, { message: 'Order must be at least 1.' })
    order?: number;
}
