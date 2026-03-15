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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { MealPlansService } from './meal-plans.service';
import { CreateMealPlanDto } from './dto/create-meal-plan.dto';
import { UpdateMealPlanDto } from './dto/update-meal-plan.dto';
import { CreateMealItemDto } from './dto/create-meal-item.dto';
import { BulkCreateMealItemsDto } from './dto/bulk-create-meal-items.dto';
import { BulkUpdateMealItemsDto } from './dto/bulk-update-meal-items.dto';
import { BulkUpsertMealItemsDto } from './dto/bulk-upsert-meal-items.dto';

@ApiTags('meal-plans')
@Controller('meal-plans')
export class MealPlansController {
  constructor(private readonly mealPlansService: MealPlansService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new meal plan' })
  create(@Body() createMealPlanDto: CreateMealPlanDto) {
    return this.mealPlansService.create(createMealPlanDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all meal plans' })
  findAll() {
    return this.mealPlansService.findAll();
  }

  @Get('client/:clientId')
  @ApiOperation({ 
    summary: 'Get all meal plans for a specific client',
    description: 'Returns all meal plans for a client, ordered by creation date (newest first)'
  })
  findByClient(@Param('clientId') clientId: string) {
    return this.mealPlansService.findByClient(+clientId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get meal plan by ID' })
  findOne(@Param('id') id: string) {
    return this.mealPlansService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update meal plan' })
  update(@Param('id') id: string, @Body() updateMealPlanDto: UpdateMealPlanDto) {
    return this.mealPlansService.update(+id, updateMealPlanDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete meal plan' })
  remove(@Param('id') id: string) {
    return this.mealPlansService.remove(+id);
  }

  @Post(':id/items')
  @ApiOperation({ summary: 'Add item to meal plan' })
  addItem(@Param('id') id: string, @Body() createItemDto: CreateMealItemDto) {
    return this.mealPlansService.addItem({ ...createItemDto, meal_plan_id: +id });
  }

  @Post(':id/items/bulk')
  @ApiOperation({ 
    summary: 'Bulk add multiple meal items to meal plan',
    description: 'Add multiple meals for multiple days at once. No image upload required.'
  })
  bulkAddItems(@Param('id') id: string, @Body() bulkDto: BulkCreateMealItemsDto) {
    return this.mealPlansService.bulkAddItems(+id, bulkDto);
  }

  @Get(':id/items')
  @ApiOperation({ 
    summary: 'Get all items for a meal plan',
    description: 'Returns all meal items sorted by day and time. Optional filter by day_of_week'
  })
  @ApiQuery({ 
    name: 'day', 
    required: false, 
    description: 'Filter by day of week (monday, tuesday, etc.)',
    example: 'monday'
  })
  getItems(@Param('id') id: string, @Query('day') day?: string) {
    return this.mealPlansService.getItems(+id, day);
  }

  @Patch('items/:itemId')
  @ApiOperation({ summary: 'Update a meal item' })
  updateItem(@Param('itemId') itemId: string, @Body() updateData: CreateMealItemDto) {
    return this.mealPlansService.updateItem(+itemId, updateData);
  }

  @Patch(':id/items/bulk')
  @ApiOperation({ 
    summary: 'Bulk update multiple meal items',
    description: 'Update multiple meal items at once. Each item must have an id. Only provided fields will be updated.'
  })
  bulkUpdateItems(@Param('id') id: string, @Body() bulkDto: BulkUpdateMealItemsDto) {
    return this.mealPlansService.bulkUpdateItems(+id, bulkDto);
  }

  @Put(':id/items/bulk')
  @ApiOperation({ 
    summary: 'Bulk upsert meal items (create or update)',
    description: 'Create or update multiple meal items at once. Items with id will be updated if they exist, items without id will be created. This is useful for syncing meal plans.'
  })
  bulkUpsertItems(@Param('id') id: string, @Body() bulkDto: BulkUpsertMealItemsDto) {
    return this.mealPlansService.bulkUpsertItems(+id, bulkDto);
  }

  @Delete('items/:itemId')
  @ApiOperation({ summary: 'Delete a meal item' })
  removeItem(@Param('itemId') itemId: string) {
    return this.mealPlansService.removeItem(+itemId);
  }
}

