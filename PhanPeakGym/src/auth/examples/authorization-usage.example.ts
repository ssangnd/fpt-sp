/**
 * Ví dụ sử dụng Hệ thống Phân quyền
 * 
 * File này chỉ để tham khảo, không được import vào code chính
 */

import { Controller, Get, Post, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { Public } from '../decorators/public.decorator';
import { CurrentUser } from '../decorators/current-user.decorator';
import { User, UserRole } from '../../entities/user.entity';

// ============================================
// EXAMPLE 1: Public Endpoint (Không cần auth)
// ============================================
export class ExampleController1 {
  @Public()
  @Get('public')
  publicEndpoint() {
    // Endpoint này không cần authentication
    return { message: 'This is public' };
  }
}

// ============================================
// EXAMPLE 2: Protected Endpoint (Cần auth)
// ============================================
export class ExampleController2 {
  @Get('protected')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  protectedEndpoint(@CurrentUser() user: User) {
    // Endpoint này yêu cầu authentication
    // User đã được extract từ JWT token và gán vào @CurrentUser()
    return {
      message: 'This is protected',
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  }
}

// ============================================
// EXAMPLE 3: Role-based Access (Chỉ Admin)
// ============================================
export class ExampleController3 {
  @Delete('admin-only')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  adminOnly(@CurrentUser() user: User) {
    // Chỉ ADMIN mới có thể truy cập
    return { message: 'Admin only endpoint' };
  }
}

// ============================================
// EXAMPLE 4: Multiple Roles (Admin hoặc Manager)
// ============================================
export class ExampleController4 {
  @Get('admin-or-manager')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiBearerAuth()
  adminOrManager(@CurrentUser() user: User) {
    // ADMIN hoặc MANAGER có thể truy cập
    return { message: 'Admin or Manager endpoint' };
  }
}

// ============================================
// EXAMPLE 5: PT Only
// ============================================
export class ExampleController5 {
  @Get('pt-only')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PT)
  @ApiBearerAuth()
  ptOnly(@CurrentUser() user: User) {
    // Chỉ PT (Personal Trainer) mới có thể truy cập
    return { message: 'PT only endpoint' };
  }
}

// ============================================
// EXAMPLE 6: Controller-level Guard
// ============================================
@UseGuards(JwtAuthGuard) // Áp dụng cho tất cả endpoints trong controller
@ApiBearerAuth()
export class ExampleController6 {
  @Get('endpoint1')
  endpoint1(@CurrentUser() user: User) {
    // Tự động protected bởi JwtAuthGuard ở controller level
    return { message: 'Protected endpoint 1' };
  }

  @Get('endpoint2')
  endpoint2(@CurrentUser() user: User) {
    // Tự động protected bởi JwtAuthGuard ở controller level
    return { message: 'Protected endpoint 2' };
  }

  @Public() // Override: endpoint này là public
  @Get('public')
  publicEndpoint() {
    return { message: 'This is public even though controller is protected' };
  }
}

// ============================================
// USAGE NOTES
// ============================================
/*
1. @Public() - Đánh dấu endpoint là public, không cần authentication
2. @UseGuards(JwtAuthGuard) - Yêu cầu authentication
3. @UseGuards(JwtAuthGuard, RolesGuard) - Yêu cầu authentication + role check
4. @Roles(UserRole.ADMIN) - Chỉ định roles được phép truy cập
5. @CurrentUser() - Extract user từ JWT token
6. @ApiBearerAuth() - Swagger documentation cho Bearer token

ROLES HIỆN CÓ:
- UserRole.ADMIN - Quản trị viên
- UserRole.MANAGER - Quản lý
- UserRole.PT - Huấn luyện viên

RESPONSE FORMAT:
- Success: Tự động wrap bởi TransformResponseInterceptor
- Error: Tự động wrap bởi HttpExceptionFilter với i18n support
*/

