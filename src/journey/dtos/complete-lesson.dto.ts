import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty } from 'class-validator';

export class CompleteLessonDto {
    @ApiProperty({ description: 'Completed Lesson MongoDB ObjectId.', example: '674123abc456def789012345' })
    @IsNotEmpty()
    @IsMongoId()
    lessonId: string;
}
