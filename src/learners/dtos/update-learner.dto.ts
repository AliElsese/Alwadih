import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { LearnerAccountStatus } from '../enums/learner.enum.js';

export class UpdateLearnerDto {
    @ApiPropertyOptional({ description: 'Learner full name.', example: 'أحمد محمد' })
    @IsOptional()
    @IsString({ message: 'Name must be a valid string.' })
    @IsNotEmpty({ message: 'Name cannot be empty.' })
    name?: string;

    @ApiPropertyOptional({ description: 'Learner unique email address.', example: 'ahmed@example.com' })
    @IsOptional()
    @IsEmail({}, { message: 'Please provide a valid email address.' })
    email?: string;

    @ApiPropertyOptional({
        description: 'Optional current curriculum Part ObjectId for the learner.',
        example: '674123abc456def789012345',
    })
    @IsOptional()
    @IsMongoId({ message: 'Invalid part ID.' })
    currentPartId?: string;

    @ApiPropertyOptional({
        enum: LearnerAccountStatus,
        description: 'Optional account status (`ACTIVE` or `DEACTIVATED`). Changing status is audited.',
        example: LearnerAccountStatus.ACTIVE,
    })
    @IsOptional()
    @IsEnum(LearnerAccountStatus, { message: 'status must be ACTIVE or DEACTIVATED.' })
    status?: LearnerAccountStatus;
}
