/**
 * Ví dụ sử dụng Standardized Response System với i18n
 * 
 * File này chỉ để tham khảo, không được import vào code chính
 */

import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { AppException } from '../utils/response.util';

// ============================================
// EXAMPLE 1: Success Response (Tự động wrap)
// ============================================
export class ExampleController1 {
  @Get('users')
  async findAll() {
    // Response sẽ tự động được wrap thành:
    // {
    //   "success": true,
    //   "statusCode": 200,
    //   "message": "Success",
    //   "data": [...users],
    //   "timestamp": "2024-01-01T00:00:00.000Z",
    //   "path": "/users"
    // }
    return this.usersService.findAll();
  }
}

// ============================================
// EXAMPLE 2: Throw Error với ErrorCode
// ============================================
export class ExampleController2 {
  @Get('users/:id')
  async findOne(@Param('id') id: string) {
    const user = await this.usersService.findOne(+id);
    
    if (!user) {
      // Throw error với ErrorCode - sẽ tự động được translate theo language
      throw AppException.notFound('User not found');
      // Response sẽ là:
      // {
      //   "success": false,
      //   "statusCode": 404,
      //   "message": "Không tìm thấy tài nguyên" (nếu lang=vi) hoặc "Resource not found" (nếu lang=en),
      //   "error": {
      //     "code": "NOT_FOUND",
      //     "message": "...",
      //     "details": null
      //   },
      //   "timestamp": "...",
      //   "path": "/users/123"
      // }
    }
    
    return user;
  }
}

// ============================================
// EXAMPLE 3: Validation Error (Tự động)
// ============================================
export class ExampleController3 {
  @Post('users')
  async create(@Body() createUserDto: CreateUserDto) {
    // Nếu validation fail, sẽ tự động trả về:
    // {
    //   "success": false,
    //   "statusCode": 400,
    //   "message": "Xác thực thất bại" (vi) hoặc "Validation failed" (en),
    //   "error": {
    //     "code": "VALIDATION_ERROR",
    //     "message": "...",
    //     "details": [
    //       {
    //         "property": "email",
    //         "constraints": {
    //           "isEmail": "email must be an email"
    //         }
    //       }
    //     ]
    //   },
    //   ...
    // }
    return this.usersService.create(createUserDto);
  }
}

// ============================================
// EXAMPLE 4: Custom Error với Details
// ============================================
export class ExampleController4 {
  @Post('users')
  async create(@Body() createUserDto: CreateUserDto) {
    const existingUser = await this.usersService.findByEmail(createUserDto.email);
    
    if (existingUser) {
      throw AppException.conflict('Email already exists');
      // Hoặc với details:
      // throw new AppHttpException(
      //   ErrorCode.ALREADY_EXISTS,
      //   'Email already exists',
      //   HttpStatus.CONFLICT,
      //   { email: createUserDto.email }
      // );
    }
    
    return this.usersService.create(createUserDto);
  }
}

// ============================================
// LANGUAGE DETECTION
// ============================================
// Language được detect từ:
// 1. Query parameter: ?lang=vi hoặc ?lang=en
// 2. Accept-Language header: Accept-Language: vi,en;q=0.9
// 3. Default: 'en'

// Example requests:
// GET /users?lang=vi  -> Vietnamese messages
// GET /users (with header Accept-Language: vi) -> Vietnamese messages
// GET /users -> English messages (default)

