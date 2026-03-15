import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../entities/user.entity';

/**
 * Roles Decorator
 * Đánh dấu endpoint cần roles nào để truy cập
 * 
 * @example
 * @Roles(UserRole.ADMIN, UserRole.MANAGER)
 * @Get('admin-only')
 * adminOnly() { ... }
 */
export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

