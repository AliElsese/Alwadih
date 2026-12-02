import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { Appearance, AppPreferenceLanguage, FontSize } from '../enums/preferences.enum.js';

export class UpdatePreferencesDto {
    @ApiPropertyOptional({ description: 'Preferred reading font size.', enum: FontSize, example: FontSize.MEDIUM })
    @IsOptional()
    @IsEnum(FontSize, {
        message: 'fontSize must be one of: small, medium, large, extra large',
    })
    fontSize?: FontSize;

    @ApiPropertyOptional({ description: 'App visual theme.', enum: Appearance, example: Appearance.SYSTEM })
    @IsOptional()
    @IsEnum(Appearance, {
        message: 'appearance must be one of: system, dark, light',
    })
    appearance?: Appearance;

    @ApiPropertyOptional({ description: 'Preferred app UI language.', enum: AppPreferenceLanguage, example: AppPreferenceLanguage.AR })
    @IsOptional()
    @IsEnum(AppPreferenceLanguage, {
        message: 'language must be one of: ar, en',
    })
    language?: AppPreferenceLanguage;

    @ApiPropertyOptional({ description: 'Enable/disable sound effects.', example: true })
    @IsOptional()
    @IsBoolean({
        message: 'sound must be a boolean value',
    })
    sound?: boolean;

    @ApiPropertyOptional({ description: 'Enable/disable haptic feedback.', example: true })
    @IsOptional()
    @IsBoolean({
        message: 'haptics must be a boolean value',
    })
    haptics?: boolean;
}
