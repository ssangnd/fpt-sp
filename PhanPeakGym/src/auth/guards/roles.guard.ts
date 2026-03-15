import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../entities/user.entity';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { AppException } from '../../common/utils/response.util';

/**
 * Roles Guard
 * Kiểm tra user có role phù hợp để truy cập endpoint không
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Lấy danh sách roles được yêu cầu từ decorator
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // Nếu không có roles requirement, cho phép truy cập
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // Lấy user từ request (đã được set bởi JwtAuthGuard)
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw AppException.unauthorized('messages.UNAUTHORIZED_ACCESS');
    }

    // Kiểm tra user có role phù hợp không
    const hasRole = requiredRoles.some((role) => user.role === role);

    if (!hasRole) {
      throw AppException.forbidden('messages.INSUFFICIENT_PERMISSIONS');
    }

    return true;
  }
}

