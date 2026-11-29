import { IsBoolean, IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateUnitDto {
    @IsString({ message: 'Arabic name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic name is required.' })
    nameAr: string;

    @IsString({ message: 'English name must be a valid string.' })
    @IsNotEmpty({ message: 'English name is required.' })
    nameEn: string;

    @IsString({ message: 'Arabic label must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic label is required.' })
    labelAr: string;

    @IsString({ message: 'English label must be a valid string.' })
    @IsNotEmpty({ message: 'English label is required.' })
    labelEn: string;

    @IsMongoId({ message: 'Part ID must be a valid MongoDB ObjectId.' })
    @IsNotEmpty({ message: 'Part ID is required.' })
    partId: string;

    @IsOptional()
    @IsBoolean({ message: 'isPublished must be a boolean value.' })
    isPublished?: boolean;
}