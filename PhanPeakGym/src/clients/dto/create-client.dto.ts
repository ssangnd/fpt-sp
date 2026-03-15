import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  Max,
  Length,
  Matches,
  IsDateString,
  MinLength,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { GenderType } from '../../entities/client.entity';

export class CreateClientDto {
  @ApiProperty({
    description: 'Full name of the client',
    example: 'Nguyễn Văn A',
    minLength: 2,
    maxLength: 255,
  })
  @IsNotEmpty({ message: 'validation.FULL_NAME_REQUIRED' })
  @IsString({ message: 'validation.FULL_NAME_MUST_BE_STRING' })
  @MinLength(2, { message: 'validation.FULL_NAME_MIN_LENGTH' })
  @MaxLength(255, { message: 'validation.FULL_NAME_MAX_LENGTH' })
  full_name: string;

  @ApiPropertyOptional({
    description: 'Phone number',
    example: '0912345678',
    pattern: '^[0-9]{10,11}$',
  })
  @IsOptional()
  @IsString({ message: 'validation.PHONE_MUST_BE_STRING' })
  @Matches(/^[0-9]{10,11}$/, {
    message: 'validation.PHONE_INVALID_FORMAT',
  })
  phone?: string;

  @ApiPropertyOptional({
    description: 'Email address',
    example: 'client@example.com',
  })
  @IsOptional()
  @IsEmail({}, { message: 'validation.EMAIL_INVALID_FORMAT' })
  @MaxLength(255, { message: 'validation.EMAIL_MAX_LENGTH' })
  email?: string;

  @ApiPropertyOptional({
    enum: GenderType,
    description: 'Gender',
    example: GenderType.MALE,
  })
  @IsOptional()
  @IsEnum(GenderType, { message: 'validation.GENDER_INVALID' })
  gender?: GenderType;

  @ApiPropertyOptional({
    description: 'Birth date in ISO format',
    example: '1990-01-01',
    type: String,
  })
  @IsOptional()
  @IsDateString({}, { message: 'validation.BIRTH_DATE_INVALID_FORMAT' })
  birth_date?: string;

  @ApiPropertyOptional({
    description: 'Avatar URL',
    example: 'https://example.com/avatar.jpg',
    maxLength: 500,
  })
  @IsOptional()
  @IsString({ message: 'validation.AVATAR_MUST_BE_STRING' })
  @MaxLength(500, { message: 'validation.AVATAR_MAX_LENGTH' })
  avatar?: string;

  @ApiPropertyOptional({
    description: 'Height in cm',
    example: 175,
    minimum: 50,
    maximum: 300,
  })
  @IsOptional()
  @IsNumber({}, { message: 'validation.HEIGHT_MUST_BE_NUMBER' })
  @Min(50, { message: 'validation.HEIGHT_MIN_VALUE' })
  @Max(300, { message: 'validation.HEIGHT_MAX_VALUE' })
  height?: number;

  @ApiPropertyOptional({
    description: 'Weight in kg',
    example: 70,
    minimum: 10,
    maximum: 500,
  })
  @IsOptional()
  @IsNumber({}, { message: 'validation.WEIGHT_MUST_BE_NUMBER' })
  @Min(10, { message: 'validation.WEIGHT_MIN_VALUE' })
  @Max(500, { message: 'validation.WEIGHT_MAX_VALUE' })
  weight?: number;

  @ApiPropertyOptional({
    description: 'Body fat percentage',
    example: 15.5,
    minimum: 0,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber({}, { message: 'validation.BODY_FAT_MUST_BE_NUMBER' })
  @Min(0, { message: 'validation.BODY_FAT_MIN_VALUE' })
  @Max(100, { message: 'validation.BODY_FAT_MAX_VALUE' })
  body_fat?: number;

  @ApiPropertyOptional({
    description: 'Assigned personal trainer ID',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber({}, { message: 'validation.ASSIGNED_PT_ID_MUST_BE_NUMBER' })
  @Min(1, { message: 'validation.ASSIGNED_PT_ID_MIN_VALUE' })
  assigned_pt_id?: number;
}

