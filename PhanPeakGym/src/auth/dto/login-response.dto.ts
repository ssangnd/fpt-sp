import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../entities/user.entity';

export class LoginResponseDto {
  @ApiProperty({ description: 'JWT access token' })
  access_token: string;

  @ApiProperty({ description: 'Refresh token for getting new access token' })
  refresh_token: string;

  @ApiProperty({ description: 'Token type', example: 'Bearer' })
  token_type: string;

  @ApiProperty({ description: 'Access token expiration in seconds', example: 3600 })
  expires_in: number;

  @ApiProperty({ description: 'Refresh token expiration in seconds', example: 604800 })
  refresh_expires_in: number;

  @ApiProperty({ description: 'User information' })
  user: {
    id: number;
    email: string;
    full_name: string;
    role: UserRole;
    avatar?: string;
  };
}

export class RefreshResponseDto {
  @ApiProperty({ description: 'New JWT access token' })
  access_token: string;

  @ApiProperty({ description: 'New refresh token' })
  refresh_token: string;

  @ApiProperty({ description: 'Token type', example: 'Bearer' })
  token_type: string;

  @ApiProperty({ description: 'Access token expiration in seconds', example: 3600 })
  expires_in: number;

  @ApiProperty({ description: 'Refresh token expiration in seconds', example: 604800 })
  refresh_expires_in: number;
}

