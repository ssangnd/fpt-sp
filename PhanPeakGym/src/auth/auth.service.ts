import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from '../users/users.service';
import { User, UserRole } from '../entities/user.entity';
import { RefreshToken } from '../entities/refresh-token.entity';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto, RefreshResponseDto } from './dto/login-response.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtPayload } from './jwt.strategy';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { AppException } from '../common/utils/response.util';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    @InjectRepository(RefreshToken)
    private refreshTokenRepository: Repository<RefreshToken>,
  ) {}

  /**
   * Validate user credentials và return JWT token
   */
  async login(loginDto: LoginDto): Promise<LoginResponseDto> {
    // Find user by email
    const user = await this.usersService.findByEmail(loginDto.email);
    
    if (!user) {
      throw AppException.unauthorized('messages.INVALID_CREDENTIALS');
    }

    // Verify password
    // const isPasswordValid = await bcrypt.compare(
    //   loginDto.password,
    //   user.password,
    // );
    const isPasswordValid = loginDto.password === user.password;

    if (!isPasswordValid) {
      throw AppException.unauthorized('messages.INVALID_CREDENTIALS');
    }

    // Generate JWT token
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    // Generate access token
    const accessTokenExpiresIn = this.configService.get<string>(
      'JWT_EXPIRES_IN',
      '1h',
    );
    const accessToken = this.jwtService.sign(payload, {
      expiresIn: accessTokenExpiresIn,
    });
    const accessTokenExpiresInSeconds = this.parseExpiresIn(
      accessTokenExpiresIn,
    );

    // Generate refresh token
    const refreshTokenExpiresIn = this.configService.get<string>(
      'JWT_REFRESH_EXPIRES_IN',
      '7d',
    );
    const refreshTokenExpiresInSeconds = this.parseExpiresIn(
      refreshTokenExpiresIn,
    );
    const refreshToken = this.generateRefreshToken();
    const refreshTokenExpiresAt = new Date();
    refreshTokenExpiresAt.setSeconds(
      refreshTokenExpiresAt.getSeconds() + refreshTokenExpiresInSeconds,
    );

    // Save refresh token to database
    await this.refreshTokenRepository.save({
      user_id: user.id,
      token: refreshToken,
      expires_at: refreshTokenExpiresAt,
      is_active: true,
    });

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      token_type: 'Bearer',
      expires_in: accessTokenExpiresInSeconds,
      refresh_expires_in: refreshTokenExpiresInSeconds,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        avatar: user.avatar,
      },
    };
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshToken(
    refreshTokenDto: RefreshTokenDto,
  ): Promise<RefreshResponseDto> {
    // Find refresh token in database
    const refreshToken = await this.refreshTokenRepository.findOne({
      where: { token: refreshTokenDto.refresh_token, is_active: true },
      relations: ['user'],
    });

    if (!refreshToken) {
      throw AppException.unauthorized('messages.INVALID_REFRESH_TOKEN');
    }

    // Check if token is expired
    if (new Date() > refreshToken.expires_at) {
      // Mark token as inactive
      await this.refreshTokenRepository.update(refreshToken.id, {
        is_active: false,
      });
      throw AppException.unauthorized('messages.REFRESH_TOKEN_EXPIRED');
    }

    const user = refreshToken.user;

    // Generate new access token
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessTokenExpiresIn = this.configService.get<string>(
      'JWT_EXPIRES_IN',
      '1h',
    );
    const accessToken = this.jwtService.sign(payload, {
      expiresIn: accessTokenExpiresIn,
    });
    const accessTokenExpiresInSeconds = this.parseExpiresIn(
      accessTokenExpiresIn,
    );

    // Generate new refresh token (rotate refresh token)
    const refreshTokenExpiresIn = this.configService.get<string>(
      'JWT_REFRESH_EXPIRES_IN',
      '7d',
    );
    const refreshTokenExpiresInSeconds = this.parseExpiresIn(
      refreshTokenExpiresIn,
    );
    const newRefreshToken = this.generateRefreshToken();
    const refreshTokenExpiresAt = new Date();
    refreshTokenExpiresAt.setSeconds(
      refreshTokenExpiresAt.getSeconds() + refreshTokenExpiresInSeconds,
    );

    // Deactivate old refresh token
    await this.refreshTokenRepository.update(refreshToken.id, {
      is_active: false,
    });

    // Save new refresh token
    await this.refreshTokenRepository.save({
      user_id: user.id,
      token: newRefreshToken,
      expires_at: refreshTokenExpiresAt,
      is_active: true,
    });

    return {
      access_token: accessToken,
      refresh_token: newRefreshToken,
      token_type: 'Bearer',
      expires_in: accessTokenExpiresInSeconds,
      refresh_expires_in: refreshTokenExpiresInSeconds,
    };
  }

  /**
   * Revoke refresh token (logout)
   */
  async revokeRefreshToken(refreshToken: string): Promise<void> {
    await this.refreshTokenRepository.update(
      { token: refreshToken },
      { is_active: false },
    );
  }

  /**
   * Revoke all refresh tokens for a user
   */
  async revokeAllUserTokens(userId: number): Promise<void> {
    await this.refreshTokenRepository.update(
      { user_id: userId, is_active: true },
      { is_active: false },
    );
  }

  /**
   * Generate secure random refresh token
   */
  private generateRefreshToken(): string {
    return crypto.randomBytes(64).toString('hex');
  }

  /**
   * Validate JWT token và return user
   */
  async validateUser(payload: JwtPayload): Promise<User> {
    const user = await this.usersService.findOne(payload.sub);
    
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  /**
   * Parse expires_in string to seconds
   * Examples: "7d" -> 604800, "1h" -> 3600, "30m" -> 1800
   */
  private parseExpiresIn(expiresIn: string): number {
    const match = expiresIn.match(/^(\d+)([smhd])$/);
    if (!match) {
      return 604800; // Default 7 days
    }

    const value = parseInt(match[1], 10);
    const unit = match[2];

    switch (unit) {
      case 's':
        return value;
      case 'm':
        return value * 60;
      case 'h':
        return value * 3600;
      case 'd':
        return value * 86400;
      default:
        return 604800;
    }
  }
}

