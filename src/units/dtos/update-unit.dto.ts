import { IsBoolean, IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateUnitDto {
    @IsOptional()
    @IsString({ message: 'Arabic name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic name cannot be empty.' })
    nameAr?: string;

    @IsOptional()
    @IsString({ message: 'English name must be a valid string.' })
    @IsNotEmpty({ message: 'English name cannot be empty.' })
    nameEn?: string;

    @IsOptional()
    @IsString({ message: 'Arabic label must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic label cannot be empty.' })
    labelAr?: string;

    @IsOptional()
    @IsString({ message: 'English label must be a valid string.' })
    @IsNotEmpty({ message: 'English label cannot be empty.' })
    labelEn?: string;

    @IsOptional()
    @IsMongoId({ message: 'Part ID must be a valid MongoDB ObjectId.' })
    partId?: string;

    @IsOptional()
    @IsBoolean({ message: 'isPublished must be a boolean value.' })
    isPublished?: boolean;
}