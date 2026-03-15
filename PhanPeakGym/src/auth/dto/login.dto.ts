import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    description: 'Email address',
    example: 'admin@example.com',
  })
  @IsNotEmpty({ message: 'validation.EMAIL_REQUIRED' })
  @IsEmail({}, { message: 'validation.EMAIL_INVALID_FORMAT' })
  email: string;

  @ApiProperty({
    description: 'Password',
    example: 'password123',
    minLength: 6,
  })
  @IsNotEmpty({ message: 'validation.PASSWORD_REQUIRED' })
  @IsString({ message: 'validation.PASSWORD_MUST_BE_STRING' })
  @MinLength(6, { message: 'validation.PASSWORD_MIN_LENGTH' })
  password: string;
}

