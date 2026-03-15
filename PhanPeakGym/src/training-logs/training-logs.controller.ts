import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiParam, ApiResponse } from '@nestjs/swagger';
import { TrainingLogsService } from './training-logs.service';
import { CreateTrainingLogDto } from './dto/create-training-log.dto';
import { UpdateTrainingLogDto } from './dto/update-training-log.dto';

@ApiTags('training-logs')
@Controller('training-logs')
export class TrainingLogsController {
  constructor(private readonly logsService: TrainingLogsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new training log' })
  create(@Body() createLogDto: CreateTrainingLogDto) {
    return this.logsService.create(createLogDto);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Get all training logs or filter by client',
    description: 'Get training logs with optional filters: client_id, date range, completion status'
  })
  @ApiQuery({
    name: 'client_id',
    required: false,
    type: Number,
    description: 'Filter by client ID',
    example: 1,
  })
  @ApiQuery({
    name: 'start_date',
    required: false,
    type: String,
    description: 'Filter by start date (YYYY-MM-DD)',
    example: '2024-01-01',
  })
  @ApiQuery({
    name: 'end_date',
    required: false,
    type: String,
    description: 'Filter by end date (YYYY-MM-DD)',
    example: '2024-01-31',
  })
  @ApiQuery({
    name: 'completed',
    required: false,
    type: Boolean,
    description: 'Filter by completion status',
    example: true,
  })
  @ApiResponse({
    status: 200,
    description: 'List of training logs',
    schema: {
      example: [
        {
          id: 1,
          client_id: 1,
          program_item_id: 1,
          date: '2024-01-15',
          completed: true,
          actual_sets: 3,
          actual_reps: '12,12,10',
          weight_used: 50,
          note: 'Good session',
          client: { id: 1, full_name: 'Nguyen Van A' },
          program_item: {
            id: 1,
            exercise: {
              id: 1,
              name: { en: 'Bench Press', vi: 'Đẩy ngực' }
            }
          }
        }
      ]
    }
  })
  findAll(
    @Query('client_id') clientId?: string,
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string,
    @Query('completed') completed?: string,
  ) {
    if (clientId) {
      const options: any = {};
      if (startDate) options.startDate = new Date(startDate);
      if (endDate) options.endDate = new Date(endDate);
      if (completed !== undefined) options.completed = completed === 'true';

      return this.logsService.findByClientId(+clientId, options);
    }
    return this.logsService.findAll();
  }

  @Get('client/:clientId')
  @ApiOperation({ 
    summary: 'Get all training logs of a specific client',
    description: 'Get training logs for a client with optional date range filter'
  })
  @ApiParam({
    name: 'clientId',
    type: Number,
    description: 'Client ID',
    example: 1,
  })
  @ApiQuery({
    name: 'start_date',
    required: false,
    type: String,
    description: 'Start date (YYYY-MM-DD)',
    example: '2024-01-01',
  })
  @ApiQuery({
    name: 'end_date',
    required: false,
    type: String,
    description: 'End date (YYYY-MM-DD)',
    example: '2024-01-31',
  })
  @ApiResponse({
    status: 200,
    description: 'List of training logs for the client'
  })
  findByClient(
    @Param('clientId') clientId: string,
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string,
  ) {
    const options: any = {};
    if (startDate) options.startDate = new Date(startDate);
    if (endDate) options.endDate = new Date(endDate);

    return this.logsService.findByClientId(+clientId, options);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get training log by ID' })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Training log ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Training log details'
  })
  @ApiResponse({
    status: 404,
    description: 'Training log not found'
  })
  findOne(@Param('id') id: string) {
    return this.logsService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update training log' })
  update(@Param('id') id: string, @Body() updateLogDto: UpdateTrainingLogDto) {
    return this.logsService.update(+id, updateLogDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete training log' })
  remove(@Param('id') id: string) {
    return this.logsService.remove(+id);
  }
}

