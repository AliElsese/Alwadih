import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsMongoId, IsOptional, ValidateNested } from 'class-validator';
import { CreateReminderDto } from './create-reminder.dto.js';

export class SyncReminderItemDto extends CreateReminderDto {
    @ApiPropertyOptional({
        description: 'Existing reminder MongoDB ObjectId to update in-place. Omit to create a new reminder.',
        example: '674123abc456def789012355',
    })
    @IsOptional()
    @IsMongoId({ message: 'Reminder id must be a valid MongoDB ObjectId when provided.' })
    id?: string;
}

export class SyncRemindersDto {
    @ApiProperty({
        description:
            'Complete desired list of reminders for the learner. Existing reminders matching `id` are updated, items without `id` are created, and omitted reminders are deleted.',
        type: [SyncReminderItemDto],
    })
    @IsArray({ message: 'reminders must be an array.' })
    @ValidateNested({ each: true })
    @Type(() => SyncReminderItemDto)
    reminders: SyncReminderItemDto[];
}
