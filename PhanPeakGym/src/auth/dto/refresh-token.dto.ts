import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RefreshTokenDto {
  @ApiProperty({
    description: 'Refresh token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @IsNotEmpty({ message: 'validation.REFRESH_TOKEN_REQUIRED' })
  @IsString({ message: 'validation.REFRESH_TOKEN_MUST_BE_STRING' })
  refresh_token: string;
}

