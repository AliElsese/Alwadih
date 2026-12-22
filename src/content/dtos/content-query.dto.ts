import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export class ContentQueryDto {
    @ApiPropertyOptional({
        description: 'Content locale (`ar` or `en`). Falls back to `Accept-Language` header, then `ar`.',
        enum: AppLanguage,
        example: AppLanguage.AR,
    })
    @IsOptional()
    @IsEnum(AppLanguage, {
        message: 'Unsupported locale. Supported locales are "ar" and "en".',
    })
    locale?: AppLanguage;
}

export class FaqQueryDto extends PaginationQueryDto {
    @ApiPropertyOptional({
        description: 'Content locale (`ar` or `en`). Falls back to `Accept-Language` header, then `ar`.',
        enum: AppLanguage,
        example: AppLanguage.AR,
    })
    @IsOptional()
    @IsEnum(AppLanguage, {
        message: 'Unsupported locale. Supported locales are "ar" and "en".',
    })
    locale?: AppLanguage;
}
