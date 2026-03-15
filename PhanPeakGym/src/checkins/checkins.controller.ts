import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import { CheckinsService } from './checkins.service';
import { CreateCheckinDto } from './dto/create-checkin.dto';
import { UpdateCheckinDto } from './dto/update-checkin.dto';
import { UploadCheckinService } from './upload-checkin.service';

@ApiTags('checkins')
@Controller('checkins')
export class CheckinsController {
  constructor(
    private readonly checkinsService: CheckinsService,
    private readonly uploadCheckinService: UploadCheckinService,
  ) {}

  @Post()
  @ApiOperation({ 
    summary: 'Create a new checkin with photos',
    description: 'Upload at least 2 photos and provide weight (required). Other measurements are optional.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['images', 'client_id', 'weight'],
      properties: {
        images: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          description: 'At least 2 photos (max 10, max 10MB each)',
          minItems: 2,
          maxItems: 10,
        },
        client_id: {
          type: 'number',
          description: 'Client ID',
        },
        weight: {
          type: 'number',
          description: 'Weight in kg (required)',
        },
        body_fat: {
          type: 'number',
          description: 'Body fat percentage',
        },
        neck: {
          type: 'number',
          description: 'Neck measurement in cm',
        },
        chest: {
          type: 'number',
          description: 'Chest measurement in cm',
        },
        waist: {
          type: 'number',
          description: 'Waist measurement in cm',
        },
        hip: {
          type: 'number',
          description: 'Hip measurement in cm',
        },
        thigh: {
          type: 'number',
          description: 'Thigh measurement in cm',
        },
        note: {
          type: 'string',
          description: 'Additional notes',
        },
      },
    },
  })
  @UseInterceptors(FilesInterceptor('images', 10))
  async create(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() createCheckinDto: CreateCheckinDto,
  ) {
    // Validate that at least 2 photos are uploaded
    if (!files || files.length < 2) {
      throw new BadRequestException('At least 2 photos are required for checkin');
    }

    // Upload photos to Firebase
    const photos = await this.uploadCheckinService.uploadCheckinPhotos(
      files,
      createCheckinDto.client_id,
    );

    // Create checkin with photos
    const checkinData = {
      ...createCheckinDto,
      photos,
    };

    return this.checkinsService.create(checkinData);
  }

  @Get()
  @ApiOperation({ summary: 'Get all checkins' })
  findAll() {
    return this.checkinsService.findAll();
  }

  @Get('client/:clientId')
  @ApiOperation({ 
    summary: 'Get all checkins for a specific client',
    description: 'Returns all checkins for a client, ordered by creation date (newest first)'
  })
  findByClient(@Param('clientId') clientId: string) {
    return this.checkinsService.findByClient(+clientId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get checkin by ID' })
  findOne(@Param('id') id: string) {
    return this.checkinsService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update checkin' })
  update(@Param('id') id: string, @Body() updateCheckinDto: UpdateCheckinDto) {
    return this.checkinsService.update(+id, updateCheckinDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete checkin' })
  remove(@Param('id') id: string) {
    return this.checkinsService.remove(+id);
  }
}

