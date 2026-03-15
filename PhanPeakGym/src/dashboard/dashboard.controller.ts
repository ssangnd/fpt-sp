import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { RevenueQueryDto, TimeFilterType } from './dto/revenue-query.dto';

@ApiTags('dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('overview')
  @ApiOperation({
    summary: 'Get dashboard overview data',
    description: 'Returns statistics, recent checkins, and pending payments for dashboard',
  })
  @ApiQuery({
    name: 'checkins_limit',
    required: false,
    type: Number,
    description: 'Number of recent checkins to return (default: 10, max: 20)',
    example: 10,
  })
  @ApiQuery({
    name: 'pending_payments_limit',
    required: false,
    type: Number,
    description: 'Number of pending payments to return (default: 10, max: 20)',
    example: 10,
  })
  @ApiResponse({
    status: 200,
    description: 'Dashboard overview data',
    schema: {
      example: {
        success: true,
        statusCode: 200,
        message: 'Success',
        data: {
          statistics: {
            total_members: {
              value: 245,
              change_percent: 12,
              change_type: 'increase',
              previous_value: 219,
            },
            total_contracts: {
              value: 189,
              change_percent: 8,
              change_type: 'increase',
              previous_value: 175,
            },
            pending_payments_count: {
              value: 15,
              change_percent: 10,
              change_type: 'decrease',
              previous_value: 17,
            },
            monthly_revenue: {
              value: 125000000,
              change_percent: 15,
              change_type: 'increase',
              previous_value: 108700000,
              formatted_value: '125M',
            },
          },
          recent_checkins: [],
          pending_payments: [],
        },
        timestamp: '2026-01-19T08:00:00.000Z',
        path: '/dashboard/overview',
      },
    },
  })
  async getOverview(
    @Query('checkins_limit') checkinsLimit?: string,
    @Query('pending_payments_limit') pendingPaymentsLimit?: string,
  ) {
    const checkinsLimitNum = Math.min(
      Math.max(parseInt(checkinsLimit || '10', 10), 1),
      20,
    );
    const pendingPaymentsLimitNum = Math.min(
      Math.max(parseInt(pendingPaymentsLimit || '10', 10), 1),
      20,
    );

    return this.dashboardService.getOverview(
      checkinsLimitNum,
      pendingPaymentsLimitNum,
    );
  }

  @Get('revenue')
  @ApiOperation({
    summary: 'Get revenue data',
    description: 'Returns revenue statistics, time series, and top customers for the specified time period',
  })
  @ApiQuery({
    name: 'time_filter',
    enum: TimeFilterType,
    description: 'Time filter type: day, week, month, or year',
    example: 'day',
  })
  @ApiQuery({
    name: 'start_date',
    type: String,
    description: 'Start date (YYYY-MM-DD)',
    example: '2025-01-01',
  })
  @ApiQuery({
    name: 'end_date',
    type: String,
    description: 'End date (YYYY-MM-DD)',
    example: '2025-01-31',
  })
  @ApiQuery({
    name: 'top_customers_limit',
    required: false,
    type: Number,
    description: 'Number of top customers to return (default: 10, max: 50)',
    example: 10,
  })
  @ApiResponse({
    status: 200,
    description: 'Revenue data',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - invalid date range or time filter',
  })
  async getRevenue(@Query() query: RevenueQueryDto) {
    const topCustomersLimit = query.top_customers_limit || 10;
    return this.dashboardService.getRevenue(
      query.time_filter,
      query.start_date,
      query.end_date,
      topCustomersLimit,
    );
  }
}
