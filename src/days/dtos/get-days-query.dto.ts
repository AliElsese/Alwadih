import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsMongoId, IsOptional } from 'class-validator';

export class GetDaysQueryDto {
    @ApiPropertyOptional({ description: 'Optional Lesson MongoDB ObjectId to filter days.', example: '674123abc456def789012345' })
    @IsOptional()
    @IsMongoId({ message: 'Lesson ID must be a valid MongoDB ObjectId.' })
    lessonId?: string;
}
