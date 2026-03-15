import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MealPlan } from '../entities/meal-plan.entity';
import { MealItem } from '../entities/meal-item.entity';
import { CreateMealPlanDto } from './dto/create-meal-plan.dto';
import { UpdateMealPlanDto } from './dto/update-meal-plan.dto';
import { CreateMealItemDto } from './dto/create-meal-item.dto';
import { BulkCreateMealItemsDto, BulkMealItemDto } from './dto/bulk-create-meal-items.dto';
import { BulkUpdateMealItemsDto, BulkUpdateMealItemDto } from './dto/bulk-update-meal-items.dto';
import { BulkUpsertMealItemsDto, BulkUpsertMealItemDto } from './dto/bulk-upsert-meal-items.dto';

@Injectable()
export class MealPlansService {
  constructor(
    @InjectRepository(MealPlan)
    private mealPlansRepository: Repository<MealPlan>,
    @InjectRepository(MealItem)
    private mealItemsRepository: Repository<MealItem>,
  ) {}

  create(createMealPlanDto: CreateMealPlanDto): Promise<MealPlan> {
    const mealPlan = this.mealPlansRepository.create(createMealPlanDto);
    return this.mealPlansRepository.save(mealPlan);
  }

  findAll(): Promise<MealPlan[]> {
    return this.mealPlansRepository.find({
      relations: ['client', 'created_by_user', 'items'],
      order: {
        created_at: 'DESC',
      },
    });
  }

  findByClient(clientId: number): Promise<MealPlan[]> {
    return this.mealPlansRepository.find({
      where: { client_id: clientId },
      relations: ['client', 'created_by_user', 'items'],
      order: {
        created_at: 'DESC',
      },
    });
  }

  findOne(id: number): Promise<MealPlan> {
    return this.mealPlansRepository.findOne({
      where: { id },
      relations: ['client', 'created_by_user', 'items'],
    });
  }

  async update(id: number, updateMealPlanDto: UpdateMealPlanDto): Promise<MealPlan> {
    await this.mealPlansRepository.update(id, updateMealPlanDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.mealPlansRepository.delete(id);
  }

  async addItem(createItemDto: CreateMealItemDto): Promise<MealItem> {
    const item = this.mealItemsRepository.create(createItemDto);
    return this.mealItemsRepository.save(item);
  }

  async bulkAddItems(mealPlanId: number, bulkDto: BulkCreateMealItemsDto): Promise<MealItem[]> {
    const items = bulkDto.items.map((item: BulkMealItemDto) => {
      return this.mealItemsRepository.create({
        meal_plan_id: mealPlanId,
        ...item,
      });
    });

    return this.mealItemsRepository.save(items);
  }

  getItems(mealPlanId: number, dayOfWeek?: string): Promise<MealItem[]> {
    const where: any = { meal_plan_id: mealPlanId };
    
    if (dayOfWeek) {
      where.day_of_week = dayOfWeek;
    }

    return this.mealItemsRepository.find({
      where,
      order: {
        day_of_week: 'ASC',
        time: 'ASC',
      },
    });
  }

  async updateItem(itemId: number, updateData: Partial<CreateMealItemDto>): Promise<MealItem> {
    await this.mealItemsRepository.update(itemId, updateData);
    return this.mealItemsRepository.findOne({ where: { id: itemId } });
  }

  async bulkUpdateItems(mealPlanId: number, bulkDto: BulkUpdateMealItemsDto): Promise<MealItem[]> {
    const updatePromises = bulkDto.items.map(async (item: BulkUpdateMealItemDto) => {
      const { id, ...updateData } = item;
      
      // Verify item belongs to meal plan
      const existingItem = await this.mealItemsRepository.findOne({
        where: { id, meal_plan_id: mealPlanId },
    });

      if (!existingItem) {
        throw new NotFoundException(`Meal item with id ${id} not found in meal plan ${mealPlanId}`);
      }

      await this.mealItemsRepository.update(id, updateData);
      return this.mealItemsRepository.findOne({ where: { id } });
    });

    return Promise.all(updatePromises);
  }

  async bulkUpsertItems(mealPlanId: number, bulkDto: BulkUpsertMealItemsDto): Promise<MealItem[]> {
    const results: MealItem[] = [];

    for (const item of bulkDto.items) {
      const { id, ...itemData } = item;

      if (id) {
        // Try to update existing item
        const existingItem = await this.mealItemsRepository.findOne({
          where: { id, meal_plan_id: mealPlanId },
        });

        if (existingItem) {
          // Update existing item
          await this.mealItemsRepository.update(id, itemData);
          const updated = await this.mealItemsRepository.findOne({ where: { id } });
          results.push(updated);
          continue;
        }
        // If id provided but item doesn't exist, create new (ignore the id)
      }

      // Create new item
      const newItem = this.mealItemsRepository.create({
        meal_plan_id: mealPlanId,
        ...itemData,
      });
      const saved = await this.mealItemsRepository.save(newItem);
      results.push(saved);
    }

    return results;
  }

  async removeItem(itemId: number): Promise<void> {
    await this.mealItemsRepository.delete(itemId);
  }
}

