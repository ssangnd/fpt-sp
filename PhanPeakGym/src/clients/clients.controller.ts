import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Put,
  Param,
  Delete,
  ParseIntPipe,
  Query,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiQuery,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { ClientsService } from './clients.service';
import { UploadAvatarService } from './upload-avatar.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { SearchClientsDto } from './dto/search-clients.dto';

@ApiTags('clients')
@Controller('clients')
export class ClientsController {
  constructor(
    private readonly clientsService: ClientsService,
    private readonly uploadAvatarService: UploadAvatarService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new client' })
  @ApiResponse({ status: 201, description: 'Client created successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  create(@Body() createClientDto: CreateClientDto) {
    return this.clientsService.create(createClientDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all clients or search clients',
    description:
      'Get all clients if no query parameters provided, or search clients with filters. Supports pagination and sorting.',
  })
  @ApiQuery({ name: 'name', required: false, description: 'Search by name (partial match)' })
  @ApiQuery({ name: 'email', required: false, description: 'Search by email (partial match)' })
  @ApiQuery({ name: 'phone', required: false, description: 'Search by phone (partial match)' })
  @ApiQuery({ name: 'gender', required: false, enum: ['male', 'female', 'other'], description: 'Filter by gender' })
  @ApiQuery({ name: 'assigned_pt_id', required: false, type: Number, description: 'Filter by assigned personal trainer ID' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['created_at', 'full_name', 'email', 'phone'], description: 'Sort by field (default: created_at)' })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'], description: 'Sort order (default: DESC)' })
  @ApiResponse({
    status: 200,
    description: 'List of clients or search results with pagination',
    schema: {
      example: {
        data: [
          {
            id: 1,
            full_name: 'Nguyen Van A',
            email: 'nguyenvana@email.com',
            phone: '0901234567',
            gender: 'male',
            assigned_pt: { id: 3, full_name: 'John Trainer' },
          },
        ],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      },
    },
  })
  findAll(@Query() searchDto: SearchClientsDto) {
    // If any search parameter is provided, use search method
    if (
      searchDto.name ||
      searchDto.email ||
      searchDto.phone ||
      searchDto.gender ||
      searchDto.assigned_pt_id ||
      searchDto.page ||
      searchDto.limit ||
      searchDto.sortBy ||
      searchDto.sortOrder
    ) {
      return this.clientsService.search(searchDto);
    }
    // Otherwise return all clients
    return this.clientsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get client by ID' })
  @ApiParam({ name: 'id', type: Number, description: 'Client ID' })
  @ApiResponse({ status: 200, description: 'Client found' })
  @ApiResponse({ status: 404, description: 'Client not found' })
  @ApiResponse({ status: 400, description: 'Invalid ID format' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.clientsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update client' })
  @ApiParam({ name: 'id', type: Number, description: 'Client ID' })
  @ApiResponse({ status: 200, description: 'Client updated successfully' })
  @ApiResponse({ status: 404, description: 'Client not found' })
  @ApiResponse({ status: 400, description: 'Validation error or invalid ID' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateClientDto: UpdateClientDto,
  ) {
    return this.clientsService.update(id, updateClientDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete client' })
  @ApiParam({ name: 'id', type: Number, description: 'Client ID' })
  @ApiResponse({ status: 200, description: 'Client deleted successfully' })
  @ApiResponse({ status: 404, description: 'Client not found' })
  @ApiResponse({ status: 400, description: 'Invalid ID format' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.clientsService.remove(id);
  }

  @Put(':id/avatar')
  @ApiOperation({
    summary: 'Update client avatar',
    description: 'Upload and update client avatar image. Image will be automatically resized to 800x800 and optimized.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Client ID',
    example: 1,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        avatar: {
          type: 'string',
          format: 'binary',
          description: 'Avatar image file (max 10MB, JPEG/PNG/WebP)',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Avatar updated successfully',
    schema: {
      example: {
        id: 1,
        full_name: 'Nguyễn Văn A',
        avatar: 'https://storage.googleapis.com/.../avatar-1-1234567890-abc123.jpg',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'No file provided or invalid file' })
  @ApiResponse({ status: 404, description: 'Client not found' })
  @UseInterceptors(FileInterceptor('avatar'))
  async updateAvatar(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No avatar file provided');
    }

    // Upload avatar to Firebase
    const avatarUrl = await this.uploadAvatarService.uploadAvatar(file, id);

    // Update client avatar
    return this.clientsService.update(id, { avatar: avatarUrl });
  }
}

