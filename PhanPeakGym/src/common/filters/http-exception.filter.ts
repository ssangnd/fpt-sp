import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { I18nService, I18nValidationException } from 'nestjs-i18n';
import { ApiResponse, ErrorCode } from '../interfaces/api-response.interface';
import { AppHttpException } from '../utils/response.util';

/**
 * Global Exception Filter với i18n support
 * Xử lý tất cả exceptions và trả về format chuẩn với message đa ngôn ngữ
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly i18n: I18nService) {}

  async catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Lấy language từ header hoặc query param
    const lang =
      (request.query.lang as string) ||
      request.headers['accept-language']?.toString().split(',')[0]?.split('-')[0] ||
      'en';

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorCode = ErrorCode.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let originalMessage: string | null = null;
    let details: any = null;

    if (exception instanceof I18nValidationException) {
      // Xử lý I18nValidationException với i18n support
      status = exception.getStatus();
      errorCode = ErrorCode.VALIDATION_ERROR;
      const errors = exception.errors || [];
      
      // Lấy translated messages cho validation errors
      const translatedErrors = await Promise.all(
        errors.map(async (error: any) => {
          const constraints = error.constraints || {};
          const translatedConstraints: any = {};
          
          for (const [key, value] of Object.entries(constraints)) {
            try {
              const translated = await this.i18n.translate(
                value as string,
                { lang },
              );
              translatedConstraints[key] =
                translated !== value ? translated : value;
            } catch {
              translatedConstraints[key] = value;
            }
          }
          
          return {
            property: error.property,
            constraints: translatedConstraints,
          };
        }),
      );
      
      message = await this.i18n.translate('errors.VALIDATION_ERROR', {
        lang,
      });
      details = translatedErrors;
    } else if (exception instanceof AppHttpException) {
      // Xử lý AppHttpException với errorCode
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse() as any;
      errorCode = exceptionResponse.errorCode || ErrorCode.INTERNAL_SERVER_ERROR;
      originalMessage = exceptionResponse.message || errorCode;
      details = exceptionResponse.details || null;
      
      // Try to translate the message first (could be a translation key like "messages.EMAIL_ALREADY_EXISTS")
      message = await this.getTranslatedMessage(originalMessage, lang);
      
      // If message wasn't translated (still the same as original), try to translate error code
      if (message === originalMessage && originalMessage === errorCode) {
        try {
          const translatedMessage = await this.i18n.translate(
            `errors.${errorCode}`,
            { lang },
          );
          const translatedStr = typeof translatedMessage === 'string' ? translatedMessage : String(translatedMessage);
          if (translatedStr && translatedStr !== `errors.${errorCode}`) {
            message = translatedStr;
          }
        } catch (e) {
          // Use original message if translation not found
        }
      }
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      // Xử lý ValidationPipe errors
      if (
        typeof exceptionResponse === 'object' &&
        'message' in exceptionResponse
      ) {
        const messages = (exceptionResponse as any).message;
        
        if (Array.isArray(messages)) {
          // Validation errors - translate each message
          errorCode = ErrorCode.VALIDATION_ERROR;
          message = await this.i18n.translate('errors.VALIDATION_ERROR', {
            lang,
          });
          
          // Try to parse structured format from I18nValidationException
          // If messages are structured objects, use them directly
          if (messages.length > 0 && typeof messages[0] === 'object' && 'property' in messages[0]) {
            // Already structured format from I18nValidationException
            details = await Promise.all(
              messages.map(async (error: any) => {
                const constraints = error.constraints || {};
                const translatedConstraints: any = {};
                
                for (const [key, value] of Object.entries(constraints)) {
                  translatedConstraints[key] = await this.getTranslatedMessage(
                    value as string,
                    lang,
                  );
                }
                
                return {
                  property: error.property,
                  constraints: translatedConstraints,
                };
              }),
            );
          } else {
            // Array of strings - translate and try to extract property name
            details = await Promise.all(
              messages.map(async (msg: string) => {
                const translated = await this.getTranslatedMessage(msg, lang);
                // Try to extract property name from translation key if possible
                // Format: "validation.PROPERTY_NAME_CONSTRAINT" or "validation.PROPERTY_CONSTRAINT"
                const propertyMatch = msg.match(/validation\.([A-Z_]+)_/);
                if (propertyMatch) {
                  const propertyName = propertyMatch[1]
                    .toLowerCase()
                    .replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
                  return {
                    property: propertyName,
                    message: translated,
                  };
                }
                return translated;
              }),
            );
          }
        } else if (typeof messages === 'string') {
          // Try to get translated message
          message = await this.getTranslatedMessage(messages, lang);
          errorCode = this.extractErrorCode(messages) || errorCode;
        }
      } else if (typeof exceptionResponse === 'string') {
        message = await this.getTranslatedMessage(exceptionResponse, lang);
        errorCode = this.extractErrorCode(exceptionResponse) || errorCode;
      }

      // Map HTTP status to error codes
      if (!errorCode || errorCode === ErrorCode.INTERNAL_SERVER_ERROR) {
        errorCode = this.mapStatusToErrorCode(status);
      }
    } else {
      // Unknown errors
      errorCode = ErrorCode.INTERNAL_SERVER_ERROR;
      originalMessage = 'Internal server error';
      message = await this.i18n.translate('errors.INTERNAL_SERVER_ERROR', {
        lang,
      });
    }

    // Get translated message for error code (chỉ nếu message chưa được translate)
    // Nếu message đã được translate từ translation key (như "messages.INVALID_CREDENTIALS"),
    // thì không override bằng error code translation
    const isMessageTranslated = 
      originalMessage &&
      message !== originalMessage &&
      !message.includes('errors.') &&
      !message.includes('messages.');
    
    if (!isMessageTranslated) {
      try {
        const translatedMessage = await this.i18n.translate(
          `errors.${errorCode}`,
          { lang },
        );
        const translatedStr = typeof translatedMessage === 'string' ? translatedMessage : String(translatedMessage);
        if (translatedStr && translatedStr !== `errors.${errorCode}`) {
          message = translatedStr;
        }
      } catch (e) {
        // Fallback to default message if translation not found
      }
    }

    const errorResponse: ApiResponse = {
      success: false,
      statusCode: status,
      message: message,
      error: {
        code: errorCode,
        message: message,
        details: details,
      },
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    response.status(status).json(errorResponse);
  }

  /**
   * Map HTTP status code to ErrorCode
   */
  private mapStatusToErrorCode(status: number): ErrorCode {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return ErrorCode.INVALID_INPUT;
      case HttpStatus.UNAUTHORIZED:
        return ErrorCode.UNAUTHORIZED;
      case HttpStatus.FORBIDDEN:
        return ErrorCode.FORBIDDEN;
      case HttpStatus.NOT_FOUND:
        return ErrorCode.NOT_FOUND;
      case HttpStatus.CONFLICT:
        return ErrorCode.RESOURCE_CONFLICT;
      case HttpStatus.INTERNAL_SERVER_ERROR:
        return ErrorCode.INTERNAL_SERVER_ERROR;
      default:
        return ErrorCode.INTERNAL_SERVER_ERROR;
    }
  }

  /**
   * Extract error code from message string
   */
  private extractErrorCode(message: string): ErrorCode | null {
    // Check if message contains error code
    for (const code of Object.values(ErrorCode)) {
      if (message.includes(code)) {
        return code;
      }
    }
    return null;
  }

  /**
   * Get translated message
   */
  private async getTranslatedMessage(
    message: string,
    lang: string,
  ): Promise<string> {
    try {
      // Try to translate if message looks like a translation key
      if (message.includes('.') || message.includes('_')) {
        const translated = await this.i18n.translate(message, { lang });
        const translatedStr = typeof translated === 'string' ? translated : String(translated);
        if (translatedStr && translatedStr !== message) {
          return translatedStr;
        }
      }
      return message;
    } catch (e) {
      return message;
    }
  }
}

