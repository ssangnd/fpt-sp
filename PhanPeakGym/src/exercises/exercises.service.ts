import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import {
  Exercise,
  MultiLanguageText,
  ExerciseDifficultyLevel,
} from '../entities/exercise.entity';
import { ExerciseCategory } from '../entities/exercise-category.entity';
import { MuscleGroup } from '../entities/muscle-group.entity';
import { ExerciseMuscleGroup } from '../entities/exercise-muscle-group.entity';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CreateMuscleGroupDto } from './dto/create-muscle-group.dto';
import { UpdateMuscleGroupDto } from './dto/update-muscle-group.dto';
import { UploadService } from './upload.service';

@Injectable()
export class ExercisesService {
  constructor(
    @InjectRepository(Exercise)
    private exercisesRepository: Repository<Exercise>,
    @InjectRepository(ExerciseCategory)
    private categoryRepository: Repository<ExerciseCategory>,
    @InjectRepository(MuscleGroup)
    private muscleGroupRepository: Repository<MuscleGroup>,
    @InjectRepository(ExerciseMuscleGroup)
    private exerciseMuscleGroupRepository: Repository<ExerciseMuscleGroup>,
    private uploadService: UploadService,
  ) {}

  async create(createExerciseDto: CreateExerciseDto): Promise<Exercise> {
    // Validate category if provided
    if (createExerciseDto.category_id) {
      const category = await this.categoryRepository.findOne({
        where: { id: createExerciseDto.category_id },
      });
      if (!category) {
        throw new NotFoundException(
          `Category with ID ${createExerciseDto.category_id} not found`,
        );
      }
    }

    // Create exercise
    const { muscle_group_ids, muscle_groups, ...exerciseData } = createExerciseDto;
    const exercise = this.exercisesRepository.create(exerciseData);
    const savedExercise = await this.exercisesRepository.save(exercise);

    // Handle muscle groups
    if (muscle_groups && muscle_groups.length > 0) {
      // Use muscle_groups array if provided (with is_primary flag)
      await this.assignMuscleGroups(
        savedExercise.id,
        muscle_groups.map((mg) => mg.id),
        muscle_groups.map((mg) => mg.is_primary || false),
      );
    } else if (muscle_group_ids && muscle_group_ids.length > 0) {
      // Use simple muscle_group_ids array
      await this.assignMuscleGroups(savedExercise.id, muscle_group_ids);
    }

    // Return exercise with relations
    return this.findOne(savedExercise.id);
  }

  private async assignMuscleGroups(
    exerciseId: number,
    muscleGroupIds: number[],
    isPrimaryFlags?: boolean[],
  ): Promise<void> {
    // Validate muscle groups exist
    const muscleGroups = await this.muscleGroupRepository.find({
      where: { id: In(muscleGroupIds) },
    });

    if (muscleGroups.length !== muscleGroupIds.length) {
      const foundIds = muscleGroups.map((mg) => mg.id);
      const missingIds = muscleGroupIds.filter((id) => !foundIds.includes(id));
      throw new NotFoundException(
        `Muscle groups with IDs ${missingIds.join(', ')} not found`,
      );
    }

    // Remove existing associations
    await this.exerciseMuscleGroupRepository.delete({ exercise_id: exerciseId });

    // Create new associations
    const associations = muscleGroupIds.map((muscleGroupId, index) => {
      const association = this.exerciseMuscleGroupRepository.create({
        exercise_id: exerciseId,
        muscle_group_id: muscleGroupId,
        is_primary: isPrimaryFlags ? isPrimaryFlags[index] || false : false,
      });
      return association;
    });

    await this.exerciseMuscleGroupRepository.save(associations);
  }

  async findAll(filters?: {
    category_id?: number;
    difficulty?: ExerciseDifficultyLevel;
    muscle_group_id?: number;
  }): Promise<Exercise[]> {
    const queryBuilder = this.exercisesRepository
      .createQueryBuilder('exercise')
      .leftJoinAndSelect('exercise.category', 'category')
      .leftJoinAndSelect('exercise.exercise_muscle_groups', 'exercise_muscle_groups')
      .leftJoinAndSelect('exercise_muscle_groups.muscle_group', 'muscle_group');

    if (filters?.category_id) {
      queryBuilder.andWhere('exercise.category_id = :categoryId', {
        categoryId: filters.category_id,
      });
    }

    if (filters?.difficulty) {
      queryBuilder.andWhere('exercise.difficulty = :difficulty', {
        difficulty: filters.difficulty,
      });
  }

    if (filters?.muscle_group_id) {
      queryBuilder.andWhere('muscle_group.id = :muscleGroupId', {
        muscleGroupId: filters.muscle_group_id,
      });
    }

    const exercises = await queryBuilder.getMany();

    // Map muscle_groups from exercise_muscle_groups relation
    return exercises.map((exercise) => ({
      ...exercise,
      muscle_groups: exercise.exercise_muscle_groups?.map((emg) => emg.muscle_group) || [],
    }));
  }

  async findOne(id: number): Promise<Exercise> {
    const exercise = await this.exercisesRepository.findOne({
      where: { id },
      relations: ['category', 'exercise_muscle_groups', 'exercise_muscle_groups.muscle_group'],
    });

    if (!exercise) {
      throw new NotFoundException(`Exercise with ID ${id} not found`);
    }

    // Map muscle_groups from exercise_muscle_groups relation
    return {
      ...exercise,
      muscle_groups: exercise.exercise_muscle_groups?.map((emg) => emg.muscle_group) || [],
    };
  }

  async update(id: number, updateExerciseDto: UpdateExerciseDto): Promise<Exercise> {
    const exercise = await this.exercisesRepository.findOne({ where: { id } });
    if (!exercise) {
      throw new NotFoundException(`Exercise with ID ${id} not found`);
    }

    // Validate category if provided
    if (updateExerciseDto.category_id) {
      const category = await this.categoryRepository.findOne({
        where: { id: updateExerciseDto.category_id },
      });
      if (!category) {
        throw new NotFoundException(
          `Category with ID ${updateExerciseDto.category_id} not found`,
        );
      }
    }

    // Update exercise fields
    const { muscle_group_ids, muscle_groups, ...exerciseData } = updateExerciseDto;
    await this.exercisesRepository.update(id, exerciseData);

    // Handle muscle groups if provided
    if (muscle_groups && muscle_groups.length > 0) {
      await this.assignMuscleGroups(
        id,
        muscle_groups.map((mg) => mg.id),
        muscle_groups.map((mg) => mg.is_primary || false),
      );
    } else if (muscle_group_ids && muscle_group_ids.length > 0) {
      await this.assignMuscleGroups(id, muscle_group_ids);
    } else if (muscle_group_ids !== undefined && muscle_group_ids.length === 0) {
      // Clear muscle groups if empty array is provided
      await this.exerciseMuscleGroupRepository.delete({ exercise_id: id });
    }

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    // Get exercise to check for images
    const exercise = await this.exercisesRepository.findOne({ where: { id } });
    
    if (exercise && exercise.images && exercise.images.length > 0) {
      // Delete images from Firebase Storage before deleting exercise
      const imageUrls = exercise.images.map((img) => img.url);
      await this.uploadService.deleteExerciseImages(imageUrls).catch((error) => {
        console.error('⚠️  Error deleting images from Firebase:', error);
        // Continue with exercise deletion even if image deletion fails
      });
    }

    await this.exercisesRepository.delete(id);
  }

  /**
   * Get all exercise categories
   */
  async findAllCategories(): Promise<ExerciseCategory[]> {
    try {
      return await this.categoryRepository.find({
        order: { code: 'ASC' },
      });
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  }

  /**
   * Get category by ID
   */
  async findCategoryById(id: number): Promise<ExerciseCategory> {
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return category;
  }

  /**
   * Create exercise category
   */
  async createCategory(createCategoryDto: CreateCategoryDto): Promise<ExerciseCategory> {
    // Check if code already exists
    const existing = await this.categoryRepository.findOne({
      where: { code: createCategoryDto.code },
    });
    if (existing) {
      throw new BadRequestException(
        `Category with code "${createCategoryDto.code}" already exists`,
      );
    }

    const category = this.categoryRepository.create(createCategoryDto);
    return this.categoryRepository.save(category);
  }

  /**
   * Update exercise category
   */
  async updateCategory(
    id: number,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<ExerciseCategory> {
    const category = await this.findCategoryById(id);

    // Check if new code conflicts with existing
    if (updateCategoryDto.code && updateCategoryDto.code !== category.code) {
      const existing = await this.categoryRepository.findOne({
        where: { code: updateCategoryDto.code },
      });
      if (existing) {
        throw new BadRequestException(
          `Category with code "${updateCategoryDto.code}" already exists`,
        );
      }
    }

    await this.categoryRepository.update(id, updateCategoryDto);
    return this.findCategoryById(id);
  }

  /**
   * Delete exercise category
   */
  async removeCategory(id: number): Promise<void> {
    const category = await this.findCategoryById(id);
    await this.categoryRepository.remove(category);
  }

  /**
   * Get all muscle groups
   */
  async findAllMuscleGroups(): Promise<MuscleGroup[]> {
    try {
      return await this.muscleGroupRepository.find({
        order: { code: 'ASC' },
      });
    } catch (error) {
      console.error('Error fetching muscle groups:', error);
      throw error;
    }
  }

  /**
   * Get muscle group by ID
   */
  async findMuscleGroupById(id: number): Promise<MuscleGroup> {
    const muscleGroup = await this.muscleGroupRepository.findOne({ where: { id } });
    if (!muscleGroup) {
      throw new NotFoundException(`Muscle group with ID ${id} not found`);
    }
    return muscleGroup;
  }

  /**
   * Create muscle group
   */
  async createMuscleGroup(
    createMuscleGroupDto: CreateMuscleGroupDto,
  ): Promise<MuscleGroup> {
    // Check if code already exists
    const existing = await this.muscleGroupRepository.findOne({
      where: { code: createMuscleGroupDto.code },
    });
    if (existing) {
      throw new BadRequestException(
        `Muscle group with code "${createMuscleGroupDto.code}" already exists`,
      );
    }

    const muscleGroup = this.muscleGroupRepository.create(createMuscleGroupDto);
    return this.muscleGroupRepository.save(muscleGroup);
  }

  /**
   * Update muscle group
   */
  async updateMuscleGroup(
    id: number,
    updateMuscleGroupDto: UpdateMuscleGroupDto,
  ): Promise<MuscleGroup> {
    const muscleGroup = await this.findMuscleGroupById(id);

    // Check if new code conflicts with existing
    if (updateMuscleGroupDto.code && updateMuscleGroupDto.code !== muscleGroup.code) {
      const existing = await this.muscleGroupRepository.findOne({
        where: { code: updateMuscleGroupDto.code },
      });
      if (existing) {
        throw new BadRequestException(
          `Muscle group with code "${updateMuscleGroupDto.code}" already exists`,
        );
      }
    }

    await this.muscleGroupRepository.update(id, updateMuscleGroupDto);
    return this.findMuscleGroupById(id);
  }

  /**
   * Delete muscle group
   */
  async removeMuscleGroup(id: number): Promise<void> {
    const muscleGroup = await this.findMuscleGroupById(id);
    await this.muscleGroupRepository.remove(muscleGroup);
  }

  /**
   * Helper method to get text in specific language
   * @param text MultiLanguageText object
   * @param lang Language code (default: 'en')
   * @returns Text in requested language or fallback to 'en'
   */
  getTextByLanguage(text: MultiLanguageText, lang: string = 'en'): string {
    return text[lang] || text.en || Object.values(text)[0] || '';
  }
}

