import { HttpException, HttpStatus } from '@nestjs/common';
import { ErrorCode } from '../interfaces/api-response.interface';

/**
 * Custom HttpException với ErrorCode support
 * Giúp controllers dễ dàng throw errors với mã lỗi chuẩn
 */
export class AppHttpException extends HttpException {
  constructor(
    errorCode: ErrorCode,
    message?: string,
    statusCode: HttpStatus = HttpStatus.BAD_REQUEST,
    details?: any,
  ) {
    const response = {
      errorCode,
      message: message || errorCode,
      details,
    };
    super(response, statusCode);
  }
}

/**
 * Helper functions để tạo các loại exceptions phổ biến
 */
export class AppException {
  static validation(message?: string, details?: any) {
    return new AppHttpException(
      ErrorCode.VALIDATION_ERROR,
      message,
      HttpStatus.BAD_REQUEST,
      details,
    );
  }

  static notFound(message?: string) {
    return new AppHttpException(
      ErrorCode.NOT_FOUND,
      message,
      HttpStatus.NOT_FOUND,
    );
  }

  static unauthorized(message?: string) {
    return new AppHttpException(
      ErrorCode.UNAUTHORIZED,
      message,
      HttpStatus.UNAUTHORIZED,
    );
  }

  static forbidden(message?: string) {
    return new AppHttpException(
      ErrorCode.FORBIDDEN,
      message,
      HttpStatus.FORBIDDEN,
    );
  }

  static conflict(message?: string) {
    return new AppHttpException(
      ErrorCode.RESOURCE_CONFLICT,
      message,
      HttpStatus.CONFLICT,
    );
  }

  static internal(message?: string) {
    return new AppHttpException(
      ErrorCode.INTERNAL_SERVER_ERROR,
      message,
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}

