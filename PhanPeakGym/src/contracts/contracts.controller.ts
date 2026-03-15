import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Put,
  Param,
  Delete,
  Query,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiParam,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { ContractsService } from './contracts.service';
import { UploadPaymentService } from './upload-payment.service';
import { PaymentRecordStatusType } from '../entities/contract.entity';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';

@ApiTags('contracts')
@Controller('contracts')
export class ContractsController {
  constructor(
    private readonly contractsService: ContractsService,
    private readonly uploadPaymentService: UploadPaymentService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new contract' })
  create(@Body() createContractDto: CreateContractDto) {
    return this.contractsService.create(createContractDto);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Get all contracts or filter by client/user',
    description: 'Get contracts with optional filters: client_id or created_by (user_id)'
  })
  @ApiQuery({
    name: 'client_id',
    required: false,
    type: Number,
    description: 'Filter contracts by client ID',
    example: 1,
  })
  @ApiQuery({
    name: 'created_by',
    required: false,
    type: Number,
    description: 'Filter contracts by user ID (PT/Manager who created)',
    example: 3,
  })
  findAll(
    @Query('client_id') clientId?: string,
    @Query('created_by') createdBy?: string,
  ) {
    if (clientId) {
      return this.contractsService.findByClientId(+clientId);
    }
    if (createdBy) {
      return this.contractsService.findByCreatedBy(+createdBy);
    }
    return this.contractsService.findAll();
  }

  @Get('client/:clientId')
  @ApiOperation({ summary: 'Get all contracts of a specific client' })
  @ApiParam({
    name: 'clientId',
    type: Number,
    description: 'Client ID',
    example: 1,
  })
  findByClient(@Param('clientId') clientId: string) {
    return this.contractsService.findByClientId(+clientId);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get all contracts created by a specific user (PT/Manager)' })
  @ApiParam({
    name: 'userId',
    type: Number,
    description: 'User ID (PT/Manager)',
    example: 3,
  })
  findByUser(@Param('userId') userId: string) {
    return this.contractsService.findByCreatedBy(+userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get contract by ID' })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Contract ID',
    example: 1,
  })
  findOne(@Param('id') id: string) {
    return this.contractsService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update contract' })
  update(@Param('id') id: string, @Body() updateContractDto: UpdateContractDto) {
    return this.contractsService.update(+id, updateContractDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete contract' })
  remove(@Param('id') id: string) {
    return this.contractsService.remove(+id);
  }

  @Post(':id/payments')
  @ApiOperation({ summary: 'Add payment to contract' })
  addPayment(@Param('id') id: string, @Body() createPaymentDto: CreatePaymentDto) {
    return this.contractsService.addPayment({ ...createPaymentDto, contract_id: +id });
  }

  @Get(':id/payments')
  @ApiOperation({ summary: 'Get all payments for a contract' })
  getPayments(@Param('id') id: string) {
    return this.contractsService.getPayments(+id);
  }

  @Put(':id/payments/:paymentId')
  @ApiOperation({
    summary: 'Update payment status and/or upload receipt image',
    description: 'Update payment status and optionally upload a receipt/proof image. Image will be automatically uploaded to Firebase Storage.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Contract ID',
    example: 1,
  })
  @ApiParam({
    name: 'paymentId',
    type: Number,
    description: 'Payment ID',
    example: 1,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['pending', 'completed', 'cancelled'],
          description: 'Payment status',
          example: 'completed',
        },
        image: {
          type: 'string',
          format: 'binary',
          description: 'Payment receipt/proof image (optional, max 10MB, JPEG/PNG/WebP)',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('image'))
  async updatePayment(
    @Param('id') contractId: string,
    @Param('paymentId') paymentId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() updatePaymentDto: UpdatePaymentDto,
  ) {
    const updateData: { status?: PaymentRecordStatusType; image?: string } = {};

    // Handle status update
    if (updatePaymentDto.status) {
      updateData.status = updatePaymentDto.status;
    }

    // Handle image upload
    if (file) {
      const imageUrl = await this.uploadPaymentService.uploadPaymentImage(
        file,
        +contractId,
        +paymentId,
      );
      updateData.image = imageUrl;
    } else if (updatePaymentDto.image) {
      // If image URL is provided directly (without file upload)
      updateData.image = updatePaymentDto.image;
    }

    // Check if at least one field is provided
    if (Object.keys(updateData).length === 0) {
      throw new BadRequestException('At least status or image must be provided');
    }

    return this.contractsService.updatePayment(+paymentId, updateData);
  }
}

