import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsMongoId, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateDayDto {
    @ApiProperty({ description: 'Arabic day name.', example: 'اليوم الأول' })
    @IsString({ message: 'Arabic day name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic day name is required.' })
    nameAr: string;

    @ApiProperty({ description: 'English day name.', example: 'Day 1' })
    @IsString({ message: 'English day name must be a valid string.' })
    @IsNotEmpty({ message: 'English day name is required.' })
    nameEn: string;

    @ApiProperty({ description: 'Arabic hint for the day.', example: 'التعرف على حروف الحلق' })
    @IsString({ message: 'Arabic hint must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic hint is required.' })
    hintAr: string;

    @ApiProperty({ description: 'English hint for the day.', example: 'Learn throat letters' })
    @IsString({ message: 'English hint must be a valid string.' })
    @IsNotEmpty({ message: 'English hint is required.' })
    hintEn: string;

    @ApiProperty({ description: 'Arabic header banner text.', example: 'أهلاً بك في اليوم الأول' })
    @IsString({ message: 'Arabic header text must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic header text is required.' })
    headerTextAr: string;

    @ApiProperty({ description: 'English header banner text.', example: 'Welcome to Day 1' })
    @IsString({ message: 'English header text must be a valid string.' })
    @IsNotEmpty({ message: 'English header text is required.' })
    headerTextEn: string;

    @ApiProperty({ description: 'Learning objective/purpose of the day.', example: 'Master pronunciation of throat letters' })
    @IsString({ message: 'Purpose must be a valid string.' })
    @IsNotEmpty({ message: 'Purpose is required.' })
    purpose: string;

    @ApiProperty({ description: 'Expected completion duration in minutes.', example: 15, minimum: 1 })
    @IsInt({ message: 'Expected time in minutes must be an integer.' })
    @Min(1, { message: 'Expected time in minutes must be at least 1.' })
    expectedTime: number;

    @ApiProperty({ description: 'Parent Lesson MongoDB ObjectId.', example: '674123abc456def789012345' })
    @IsMongoId({ message: 'Lesson ID must be a valid MongoDB ObjectId.' })
    @IsNotEmpty({ message: 'Lesson ID is required.' })
    lessonId: string;

    @ApiProperty({ description: 'Display order of the day inside its lesson (starts at 1).', example: 1, minimum: 1 })
    @IsInt({ message: 'Order must be an integer.' })
    @Min(1, { message: 'Order must be at least 1.' })
    order: number;
}
