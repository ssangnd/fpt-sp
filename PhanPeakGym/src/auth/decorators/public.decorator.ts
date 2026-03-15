import { SetMetadata } from '@nestjs/common';

/**
 * Public Decorator
 * Đánh dấu endpoint là public, không cần authentication
 * 
 * @example
 * @Public()
 * @Post('login')
 * login() { ... }
 */
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

