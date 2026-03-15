import {
  Controller,
  Post,
  Body,
  Get,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
} from '@nestjs/swagger';
import { MailService } from './mail.service';
import { TrainingProgramMailService } from './training-program-mail.service';
import { MealPlanMailService } from './meal-plan-mail.service';
import {
  SendTrainingProgramEmailDto,
  SendBulkTrainingProgramEmailDto,
} from './dto/send-training-program-email.dto';
import {
  SendMealPlanEmailDto,
  SendBulkMealPlanEmailDto,
} from './dto/send-meal-plan-email.dto';

@ApiTags('mail')
@Controller('mail')
export class MailController {
  constructor(
    private readonly mailService: MailService,
    private readonly trainingProgramMailService: TrainingProgramMailService,
    private readonly mealPlanMailService: MealPlanMailService,
  ) {}

  @Get('verify')
  @ApiOperation({
    summary: 'Verify SMTP connection',
    description: 'Test SMTP connection configuration',
  })
  @ApiResponse({
    status: 200,
    description: 'SMTP connection status',
    schema: {
      example: {
        success: true,
        message: 'SMTP connection verified successfully',
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'SMTP connection failed',
  })
  async verifyConnection() {
    const isVerified = await this.mailService.verifyConnection();
    return {
      success: isVerified,
      message: isVerified
        ? 'SMTP connection verified successfully'
        : 'SMTP connection verification failed',
    };
  }

  @Get('config')
  @ApiOperation({
    summary: 'Get mail configuration (without sensitive data)',
    description: 'Returns current mail configuration for debugging',
  })
  @ApiResponse({
    status: 200,
    description: 'Mail configuration',
  })
  getConfig() {
    return {
      success: true,
      config: this.mailService.getConfig(),
    };
  }

  @Post('training-program/send')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Send training program to client via email',
    description:
      'Sends a training program schedule to the client via email. The email will be sent to the client email address associated with the training program.',
  })
  @ApiBody({ type: SendTrainingProgramEmailDto })
  @ApiResponse({
    status: 200,
    description: 'Email sent successfully',
    schema: {
      example: {
        success: true,
        messageId: '<message-id@example.com>',
        message: 'Training program email sent successfully',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Training program or client not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Client email is not available',
  })
  @ApiResponse({
    status: 500,
    description: 'Failed to send email',
  })
  async sendTrainingProgramEmail(@Body() dto: SendTrainingProgramEmailDto) {
    const result = await this.trainingProgramMailService.sendTrainingProgramToClient(
      dto.program_id,
      dto.client_email,
    );

    if (!result.success) {
      return {
        success: false,
        error: result.error,
      };
    }

    return {
      success: true,
      messageId: result.messageId,
      message: 'Training program email sent successfully',
    };
  }

  @Post('training-program/send-bulk')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Send training programs to multiple clients',
    description:
      'Sends training program schedules to multiple clients. Each program will be sent to its associated client.',
  })
  @ApiBody({ type: SendBulkTrainingProgramEmailDto })
  @ApiResponse({
    status: 200,
    description: 'Bulk email operation completed',
    schema: {
      example: {
        success: true,
        total: 3,
        successful: 2,
        failed: 1,
        results: [
          {
            programId: 1,
            success: true,
            messageId: '<message-id@example.com>',
          },
          {
            programId: 2,
            success: true,
            messageId: '<message-id@example.com>',
          },
          {
            programId: 3,
            success: false,
            error: 'Client email is not available',
          },
        ],
      },
    },
  })
  async sendBulkTrainingProgramEmail(
    @Body() dto: SendBulkTrainingProgramEmailDto,
  ) {
    const results = await this.trainingProgramMailService.sendTrainingProgramsToClients(
      dto.program_ids,
    );

    const successful = results.filter((r) => r.success).length;
    const failed = results.filter((r) => !r.success).length;

    return {
      success: true,
      total: results.length,
      successful,
      failed,
      results,
    };
  }

  @Post('meal-plan/send')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Send meal plan to client via email',
    description:
      'Sends a meal plan to the client via email. The email will be sent to the client email address associated with the meal plan.',
  })
  @ApiBody({ type: SendMealPlanEmailDto })
  @ApiResponse({
    status: 200,
    description: 'Email sent successfully',
    schema: {
      example: {
        success: true,
        messageId: '<message-id@example.com>',
        message: 'Meal plan email sent successfully',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Meal plan or client not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Client email is not available',
  })
  @ApiResponse({
    status: 500,
    description: 'Failed to send email',
  })
  async sendMealPlanEmail(@Body() dto: SendMealPlanEmailDto) {
    const result = await this.mealPlanMailService.sendMealPlanToClient(
      dto.meal_plan_id,
      dto.client_email,
    );

    if (!result.success) {
      return {
        success: false,
        error: result.error,
      };
    }

    return {
      success: true,
      messageId: result.messageId,
      message: 'Meal plan email sent successfully',
    };
  }

  @Post('meal-plan/send-bulk')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Send meal plans to multiple clients',
    description:
      'Sends meal plans to multiple clients. Each meal plan will be sent to its associated client.',
  })
  @ApiBody({ type: SendBulkMealPlanEmailDto })
  @ApiResponse({
    status: 200,
    description: 'Bulk email operation completed',
    schema: {
      example: {
        success: true,
        total: 3,
        successful: 2,
        failed: 1,
        results: [
          {
            mealPlanId: 1,
            success: true,
            messageId: '<message-id@example.com>',
          },
          {
            mealPlanId: 2,
            success: true,
            messageId: '<message-id@example.com>',
          },
          {
            mealPlanId: 3,
            success: false,
            error: 'Client email is not available',
          },
        ],
      },
    },
  })
  async sendBulkMealPlanEmail(@Body() dto: SendBulkMealPlanEmailDto) {
    const results = await this.mealPlanMailService.sendMealPlansToClients(
      dto.meal_plan_ids,
    );

    const successful = results.filter((r) => r.success).length;
    const failed = results.filter((r) => !r.success).length;

    return {
      success: true,
      total: results.length,
      successful,
      failed,
      results,
    };
  }
}

