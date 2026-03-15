import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Headers,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiConsumes,
} from '@nestjs/swagger';
import { ExercisesService } from './exercises.service';
import { UploadService } from './upload.service';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CreateMuscleGroupDto } from './dto/create-muscle-group.dto';
import { UpdateMuscleGroupDto } from './dto/update-muscle-group.dto';
import { ExerciseDifficultyLevel } from '../entities/exercise.entity';
import { getTextByLanguage, extractLanguage } from '../common/utils/language.util';

@ApiTags('exercises')
@Controller('exercises')
export class ExercisesController {
  constructor(
    private readonly exercisesService: ExercisesService,
    private readonly uploadService: UploadService,
  ) {}

  @Post()
  @UseInterceptors(FilesInterceptor('imageFiles', 10))
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiOperation({
    summary: 'Create a new exercise',
    description:
      'Create exercise with flexible options:\n\n' +
      '**Option 1 - Upload Files (Multipart):**\n' +
      '- Select "multipart/form-data" in Media Type dropdown\n' +
      '- Upload imageFiles (optional, max 10 files)\n' +
      '- Fill name_en, name_vi, category_id, etc.\n\n' +
      '**Option 2 - JSON with URLs:**\n' +
      '- Select "application/json" in Media Type dropdown\n' +
      '- Provide images as array of {url, order, caption}\n\n' +
      '**Option 3 - No Images:**\n' +
      '- Use JSON format, omit images field',
  })
  @ApiBody({
    description: 'Exercise data - supports both file upload and JSON',
    schema: {
      type: 'object',
      properties: {
        // For multipart/form-data (file upload)
        imageFiles: {
          type: 'array',
          items: { 
            type: 'string', 
            format: 'binary',
          },
          description: '(Multipart only) Upload image files - max 10 files, 10MB each',
        },
        name_en: { 
          type: 'string', 
          example: 'Bench Press',
          description: '(Multipart) English name' 
        },
        name_vi: { 
          type: 'string', 
          example: 'Đẩy ngực',
          description: '(Multipart) Vietnamese name'
        },
        category_id: { 
          type: 'number', 
          example: 1,
          description: 'Category ID'
        },
        difficulty: { 
          type: 'string',
          enum: ['beginner', 'intermediate', 'advanced'],
          example: 'intermediate',
          description: 'Difficulty level'
        },
        captions: { 
          type: 'string', 
          example: '["Starting position","End position"]',
          description: '(Multipart only) JSON array of captions for each image'
        },
        muscle_group_ids: {
          type: 'string',
          example: '[1,3,5]',
          description: '(Multipart only) JSON array of muscle group IDs'
        },
        description_en: { type: 'string', example: 'Classic chest exercise' },
        description_vi: { type: 'string', example: 'Bài tập ngực cổ điển' },
        video: { type: 'string', example: 'https://youtube.com/watch?v=...' },
        // For application/json (with URLs or no images)
        name: {
          type: 'object',
          properties: {
            en: { type: 'string', example: 'Bench Press' },
            vi: { type: 'string', example: 'Đẩy ngực' },
          },
          description: '(JSON only) Exercise name object'
        },
        images: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              url: { type: 'string', example: 'https://storage.googleapis.com/.../image.jpg' },
              order: { type: 'number', example: 1 },
              caption: { type: 'string', example: 'Starting position' },
            },
          },
          description: '(JSON only) Array of image URLs'
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Exercise created successfully',
    schema: {
      example: {
        id: 1,
        name: { en: 'Bench Press', vi: 'Đẩy ngực' },
        category_id: 1,
        difficulty: 'intermediate',
        images: [
          { url: 'https://storage.googleapis.com/bucket/bench-press-1.jpg', order: 1, caption: 'Starting position' },
          { url: 'https://storage.googleapis.com/bucket/bench-press-2.jpg', order: 2, caption: 'Bottom position' },
        ],
        video: 'https://youtube.com/watch?v=example',
        category: {
          id: 1,
          code: 'strength',
          name: { en: 'Strength', vi: 'Sức mạnh' },
        },
        muscle_groups: [
          {
            id: 1,
            code: 'chest',
            name: { en: 'Chest', vi: 'Ngực' },
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Category or muscle group not found',
  })
  async create(
    @Body() body: any,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    let createExerciseDto: CreateExerciseDto;

    // Check if files are uploaded (multipart/form-data)
    if (files && files.length > 0) {
      // Parse form data
      let captions: string[] | undefined;
      if (body.captions) {
        try {
          captions = JSON.parse(body.captions);
        } catch (error) {
          throw new BadRequestException('Invalid captions format');
        }
      }

      // Upload images to Firebase
      const images = await this.uploadService.uploadExerciseImages(
        files,
        body.name_en || 'exercise',
        captions,
      );

      // Parse muscle_group_ids if provided
      let muscle_group_ids: number[] | undefined;
      if (body.muscle_group_ids) {
        try {
          muscle_group_ids = JSON.parse(body.muscle_group_ids);
        } catch (error) {
          throw new BadRequestException('Invalid muscle_group_ids format');
        }
      }

      // Build DTO from form data
      createExerciseDto = {
        name: {
          en: body.name_en,
          vi: body.name_vi,
        },
        category_id: body.category_id ? parseInt(body.category_id) : undefined,
        difficulty: body.difficulty,
        images,
        video: body.video,
        muscle_group_ids,
        description:
          body.description_en && body.description_vi
            ? {
                en: body.description_en,
                vi: body.description_vi,
              }
            : undefined,
      };
    } else {
      // No files, use body as-is (JSON or form-data without files)
      createExerciseDto = body;
    }

    return this.exercisesService.create(createExerciseDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all exercises',
    description:
      'Returns exercises with multi-language support. Language can be specified via ?lang query parameter or Accept-Language header. Query parameter takes priority. Supports filtering by category, difficulty, and muscle group.',
  })
  @ApiQuery({
    name: 'lang',
    required: false,
    enum: ['en', 'vi'],
    description:
      'Language code (en, vi). If not provided, will use Accept-Language header. If neither is provided, returns full JSONB object.',
    example: 'vi',
  })
  @ApiQuery({
    name: 'category_id',
    required: false,
    type: Number,
    description: 'Filter by exercise category ID (e.g., 1 for strength, 2 for core)',
    example: 1,
  })
  @ApiQuery({
    name: 'difficulty',
    required: false,
    enum: ExerciseDifficultyLevel,
    description: 'Filter by difficulty level',
    example: ExerciseDifficultyLevel.INTERMEDIATE,
  })
  @ApiQuery({
    name: 'muscle_group_id',
    required: false,
    type: Number,
    description: 'Filter by muscle group ID (e.g., 1 for chest, 2 for back)',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'List of exercises',
    schema: {
      example: [
        {
          id: 1,
          name: { en: 'Bench Press', vi: 'Đẩy ngực' },
          name_text: 'Đẩy ngực',
          category_id: 1,
          difficulty: 'intermediate',
          images: [
            { url: 'https://storage.googleapis.com/bucket/bench-press-1.jpg', order: 1, caption: 'Starting position' },
            { url: 'https://storage.googleapis.com/bucket/bench-press-2.jpg', order: 2 },
          ],
          video: 'https://youtube.com/watch?v=example',
          category: {
            id: 1,
            code: 'strength',
            name: { en: 'Strength', vi: 'Sức mạnh' },
          },
          category_name: 'Sức mạnh',
          muscle_groups: [
            {
              id: 1,
              code: 'chest',
              name: { en: 'Chest', vi: 'Ngực' },
            },
          ],
          muscle_groups_text: [
            {
              id: 1,
              code: 'chest',
              name: 'Ngực',
              is_primary: true,
            },
          ],
        },
      ],
    },
  })
  async findAll(
    @Query('lang') lang?: string,
    @Query('category_id') categoryId?: string,
    @Query('difficulty') difficulty?: ExerciseDifficultyLevel,
    @Query('muscle_group_id') muscleGroupId?: string,
    @Headers('accept-language') acceptLanguage?: string,
  ) {
    const filters: any = {};
    if (categoryId) filters.category_id = parseInt(categoryId);
    if (difficulty) filters.difficulty = difficulty;
    if (muscleGroupId) filters.muscle_group_id = parseInt(muscleGroupId);

    const exercises = await this.exercisesService.findAll(filters);
    // Priority: query param > header > default 'en'
    const selectedLang = lang || extractLanguage(acceptLanguage);

    // Transform response if language is specified (either via query param or header)
    // Only return full JSONB if neither lang param nor Accept-Language header is provided
    if (lang || acceptLanguage) {
      return exercises.map((exercise) => ({
          ...exercise,
          name_text: getTextByLanguage(exercise.name, selectedLang),
        description_text: exercise.description
          ? getTextByLanguage(exercise.description, selectedLang)
          : null,
        category_name: exercise.category
          ? getTextByLanguage(exercise.category.name, selectedLang)
          : null,
        muscle_groups_text: exercise.muscle_groups?.map((mg) => ({
          id: mg.id,
          code: mg.code,
          name: getTextByLanguage(mg.name, selectedLang),
          is_primary: exercise.exercise_muscle_groups?.find(
            (emg) => emg.muscle_group_id === mg.id,
          )?.is_primary || false,
        })),
      }));
    }

    // Otherwise return full JSONB objects (no language preference specified)
    return exercises;
  }

  // IMPORTANT: Specific routes must be defined BEFORE parameterized routes (:id)
  // Otherwise, 'categories' and 'muscle-groups' will be treated as IDs
  @Get('categories')
  @ApiOperation({
    summary: 'Get all exercise categories',
    description:
      'Returns all exercise categories with multi-language support. Language can be specified via ?lang query parameter or Accept-Language header. Query parameter takes priority.',
  })
  @ApiQuery({
    name: 'lang',
    required: false,
    enum: ['en', 'vi'],
    description:
      'Language code (en, vi). If not provided, will use Accept-Language header. If neither is provided, returns full JSONB object.',
    example: 'vi',
  })
  @ApiResponse({
    status: 200,
    description: 'List of exercise categories',
    schema: {
      example: [
        {
          id: 1,
          code: 'strength',
          name: { en: 'Strength', vi: 'Sức mạnh' },
          name_text: 'Sức mạnh',
        },
      ],
    },
  })
  async getCategories(
    @Query('lang') lang?: string,
    @Headers('accept-language') acceptLanguage?: string,
  ) {
    const categories = await this.exercisesService.findAllCategories();
    // Priority: query param > header > default 'en'
    const selectedLang = lang || extractLanguage(acceptLanguage);

    // Transform if language is specified (either via query param or header)
    if (lang || acceptLanguage) {
      return categories.map((category) => ({
        ...category,
        name_text: getTextByLanguage(category.name, selectedLang),
      }));
    }

    // Otherwise return full JSONB objects
    return categories;
  }

  @Post('categories')
  @ApiOperation({
    summary: 'Create a new exercise category',
    description: 'Create a new exercise category with multi-language support.',
  })
  @ApiBody({ type: CreateCategoryDto })
  @ApiResponse({
    status: 201,
    description: 'Category created successfully',
    schema: {
      example: {
        id: 1,
        code: 'strength',
        name: { en: 'Strength', vi: 'Sức mạnh' },
        icon: null,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Category with this code already exists',
  })
  createCategory(@Body() createCategoryDto: CreateCategoryDto) {
    return this.exercisesService.createCategory(createCategoryDto);
  }

  @Get('categories/:id')
  @ApiOperation({
    summary: 'Get category by ID',
    description: 'Returns category with multi-language support.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Category ID',
    example: 1,
  })
  @ApiQuery({
    name: 'lang',
    required: false,
    enum: ['en', 'vi'],
    description:
      'Language code (en, vi). If not provided, will use Accept-Language header. If neither is provided, returns full JSONB object.',
    example: 'vi',
  })
  @ApiResponse({
    status: 200,
    description: 'Category details',
  })
  @ApiResponse({
    status: 404,
    description: 'Category not found',
  })
  async getCategoryById(
    @Param('id') id: string,
    @Query('lang') lang?: string,
    @Headers('accept-language') acceptLanguage?: string,
  ) {
    const category = await this.exercisesService.findCategoryById(+id);
    const selectedLang = lang || extractLanguage(acceptLanguage);

    if (lang || acceptLanguage) {
      return {
        ...category,
        name_text: getTextByLanguage(category.name, selectedLang),
      };
    }

    return category;
  }

  @Patch('categories/:id')
  @ApiOperation({
    summary: 'Update exercise category',
    description: 'Update category fields. All fields are optional.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Category ID',
    example: 1,
  })
  @ApiBody({ type: UpdateCategoryDto })
  @ApiResponse({
    status: 200,
    description: 'Category updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Category not found or code already exists',
  })
  updateCategory(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.exercisesService.updateCategory(+id, updateCategoryDto);
  }

  @Delete('categories/:id')
  @ApiOperation({
    summary: 'Delete exercise category',
    description:
      'Delete a category by ID. Note: Category cannot be deleted if it is used by exercises.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Category ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Category deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Category not found',
  })
  removeCategory(@Param('id') id: string) {
    return this.exercisesService.removeCategory(+id);
  }

  @Get('muscle-groups')
  @ApiOperation({
    summary: 'Get all muscle groups',
    description:
      'Returns all muscle groups with multi-language support. Language can be specified via ?lang query parameter or Accept-Language header. Query parameter takes priority.',
  })
  @ApiQuery({
    name: 'lang',
    required: false,
    enum: ['en', 'vi'],
    description:
      'Language code (en, vi). If not provided, will use Accept-Language header. If neither is provided, returns full JSONB object.',
    example: 'vi',
  })
  @ApiResponse({
    status: 200,
    description: 'List of muscle groups',
    schema: {
      example: [
        {
          id: 1,
          code: 'chest',
          name: { en: 'Chest', vi: 'Ngực' },
          name_text: 'Ngực',
        },
      ],
    },
  })
  async getMuscleGroups(
    @Query('lang') lang?: string,
    @Headers('accept-language') acceptLanguage?: string,
  ) {
    const muscleGroups = await this.exercisesService.findAllMuscleGroups();
    // Priority: query param > header > default 'en'
    const selectedLang = lang || extractLanguage(acceptLanguage);

    // Transform if language is specified (either via query param or header)
    if (lang || acceptLanguage) {
      return muscleGroups.map((mg) => ({
        ...mg,
        name_text: getTextByLanguage(mg.name, selectedLang),
      }));
    }

    // Otherwise return full JSONB objects
    return muscleGroups;
  }

  @Post('muscle-groups')
  @ApiOperation({
    summary: 'Create a new muscle group',
    description: 'Create a new muscle group with multi-language support.',
  })
  @ApiBody({ type: CreateMuscleGroupDto })
  @ApiResponse({
    status: 201,
    description: 'Muscle group created successfully',
    schema: {
      example: {
        id: 1,
        code: 'chest',
        name: { en: 'Chest', vi: 'Ngực' },
        icon: null,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Muscle group with this code already exists',
  })
  createMuscleGroup(@Body() createMuscleGroupDto: CreateMuscleGroupDto) {
    return this.exercisesService.createMuscleGroup(createMuscleGroupDto);
  }

  @Get('muscle-groups/:id')
  @ApiOperation({
    summary: 'Get muscle group by ID',
    description: 'Returns muscle group with multi-language support.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Muscle group ID',
    example: 1,
  })
  @ApiQuery({
    name: 'lang',
    required: false,
    enum: ['en', 'vi'],
    description:
      'Language code (en, vi). If not provided, will use Accept-Language header. If neither is provided, returns full JSONB object.',
    example: 'vi',
  })
  @ApiResponse({
    status: 200,
    description: 'Muscle group details',
  })
  @ApiResponse({
    status: 404,
    description: 'Muscle group not found',
  })
  async getMuscleGroupById(
    @Param('id') id: string,
    @Query('lang') lang?: string,
    @Headers('accept-language') acceptLanguage?: string,
  ) {
    const muscleGroup = await this.exercisesService.findMuscleGroupById(+id);
    const selectedLang = lang || extractLanguage(acceptLanguage);

    if (lang || acceptLanguage) {
      return {
        ...muscleGroup,
        name_text: getTextByLanguage(muscleGroup.name, selectedLang),
      };
    }

    return muscleGroup;
  }

  @Patch('muscle-groups/:id')
  @ApiOperation({
    summary: 'Update muscle group',
    description: 'Update muscle group fields. All fields are optional.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Muscle group ID',
    example: 1,
  })
  @ApiBody({ type: UpdateMuscleGroupDto })
  @ApiResponse({
    status: 200,
    description: 'Muscle group updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Muscle group not found or code already exists',
  })
  updateMuscleGroup(
    @Param('id') id: string,
    @Body() updateMuscleGroupDto: UpdateMuscleGroupDto,
  ) {
    return this.exercisesService.updateMuscleGroup(+id, updateMuscleGroupDto);
  }

  @Delete('muscle-groups/:id')
  @ApiOperation({
    summary: 'Delete muscle group',
    description:
      'Delete a muscle group by ID. Note: Muscle group cannot be deleted if it is used by exercises.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Muscle group ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Muscle group deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Muscle group not found',
  })
  removeMuscleGroup(@Param('id') id: string) {
    return this.exercisesService.removeMuscleGroup(+id);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get exercise by ID',
    description:
      'Returns exercise with multi-language support. Use ?lang=en or ?lang=vi to get text in specific language, or use Accept-Language header.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Exercise ID',
    example: 1,
  })
  @ApiQuery({
    name: 'lang',
    required: false,
    enum: ['en', 'vi'],
    description: 'Language code (en, vi). If not provided, returns full JSONB object.',
    example: 'vi',
  })
  @ApiResponse({
    status: 200,
    description: 'Exercise details',
    schema: {
      example: {
        id: 1,
        name: { en: 'Bench Press', vi: 'Đẩy ngực' },
        name_text: 'Đẩy ngực',
        category_id: 1,
        difficulty: 'intermediate',
        images: [
          { url: 'https://storage.googleapis.com/bucket/bench-press-1.jpg', order: 1, caption: 'Starting position' },
          { url: 'https://storage.googleapis.com/bucket/bench-press-2.jpg', order: 2, caption: 'Bottom position' },
        ],
        video: 'https://youtube.com/watch?v=example',
        category: {
          id: 1,
          code: 'strength',
          name: { en: 'Strength', vi: 'Sức mạnh' },
        },
        category_name: 'Sức mạnh',
        muscle_groups: [
          {
            id: 1,
            code: 'chest',
            name: { en: 'Chest', vi: 'Ngực' },
          },
        ],
        muscle_groups_text: [
          {
            id: 1,
            code: 'chest',
            name: 'Ngực',
            is_primary: true,
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Exercise not found',
  })
  async findOne(
    @Param('id') id: string,
    @Query('lang') lang?: string,
    @Headers('accept-language') acceptLanguage?: string,
  ) {
    const exercise = await this.exercisesService.findOne(+id);
    // Priority: query param > header > default 'en'
    const selectedLang = lang || extractLanguage(acceptLanguage);

    // Transform response if language is specified (either via query param or header)
    if (lang || acceptLanguage) {
      return {
        ...exercise,
        name_text: getTextByLanguage(exercise.name, selectedLang),
        description_text: exercise.description
          ? getTextByLanguage(exercise.description, selectedLang)
          : null,
        category_name: exercise.category
          ? getTextByLanguage(exercise.category.name, selectedLang)
          : null,
        muscle_groups_text: exercise.muscle_groups?.map((mg) => ({
          id: mg.id,
          code: mg.code,
          name: getTextByLanguage(mg.name, selectedLang),
          is_primary: exercise.exercise_muscle_groups?.find(
            (emg) => emg.muscle_group_id === mg.id,
          )?.is_primary || false,
        })),
      };
    }

    // Otherwise return full JSONB object (no language preference specified)
    return exercise;
  }

  @Patch(':id')
  @UseInterceptors(FilesInterceptor('imageFiles', 10))
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiOperation({
    summary: 'Update exercise',
    description:
      'Update exercise fields with flexible options:\n\n' +
      '**Option 1 - Update with File Upload:**\n' +
      '- Select "multipart/form-data"\n' +
      '- Upload new imageFiles (will REPLACE all existing images)\n' +
      '- Update other fields as needed\n\n' +
      '**Option 2 - Update with JSON:**\n' +
      '- Select "application/json"\n' +
      '- Update any fields (name, category, images URLs, etc.)\n' +
      '- Fields not provided will remain unchanged\n\n' +
      '**Option 3 - Update without touching images:**\n' +
      '- Use JSON, don\'t include images field\n' +
      '- Only update other fields',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Exercise ID',
    example: 1,
  })
  @ApiBody({
    description: 'Fields to update - all optional',
    schema: {
      type: 'object',
      properties: {
        // For multipart/form-data
        imageFiles: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          description: '(Multipart) Upload new images - will REPLACE all existing images',
        },
        name_en: { type: 'string', example: 'Updated Name' },
        name_vi: { type: 'string', example: 'Tên đã cập nhật' },
        category_id: { type: 'number', example: 2 },
        difficulty: { 
          type: 'string',
          enum: ['beginner', 'intermediate', 'advanced'],
        },
        captions: { 
          type: 'string', 
          example: '["New caption 1","New caption 2"]',
          description: '(Multipart) Captions for new images'
        },
        muscle_group_ids: {
          type: 'string',
          example: '[2,4,6]',
          description: '(Multipart) JSON array of muscle group IDs'
        },
        description_en: { type: 'string' },
        description_vi: { type: 'string' },
        video: { type: 'string' },
        // For application/json
        name: {
          type: 'object',
          properties: {
            en: { type: 'string' },
            vi: { type: 'string' },
          },
          description: '(JSON) Update exercise name'
        },
        images: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              url: { type: 'string' },
              order: { type: 'number' },
              caption: { type: 'string' },
            },
          },
          description: '(JSON) Update images with URLs - will REPLACE existing images',
        },
        description: {
          type: 'object',
          properties: {
            en: { type: 'string' },
            vi: { type: 'string' },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Exercise updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Exercise, category, or muscle group not found',
  })
  async update(
    @Param('id') id: string,
    @Body() body: any,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    let updateExerciseDto: UpdateExerciseDto;

    // Check if files are uploaded (multipart/form-data with new images)
    if (files && files.length > 0) {
      const exercise = await this.exercisesService.findOne(+id);

      // Parse captions
      let captions: string[] | undefined;
      if (body.captions) {
        try {
          captions = JSON.parse(body.captions);
        } catch (error) {
          throw new BadRequestException('Invalid captions format');
        }
      }

      // Delete old images from Firebase
      if (exercise.images && exercise.images.length > 0) {
        const oldImageUrls = exercise.images.map((img) => img.url);
        await this.uploadService.deleteExerciseImages(oldImageUrls).catch((err) => {
          console.error('⚠️  Error deleting old images:', err);
        });
      }

      // Upload new images
      const images = await this.uploadService.uploadExerciseImages(
        files,
        exercise.name.en || 'exercise',
        captions,
      );

      // Parse muscle_group_ids if provided
      let muscle_group_ids: number[] | undefined;
      if (body.muscle_group_ids) {
        try {
          muscle_group_ids = JSON.parse(body.muscle_group_ids);
        } catch (error) {
          throw new BadRequestException('Invalid muscle_group_ids format');
        }
      }

      // Build DTO from form data
      updateExerciseDto = {
        name: body.name_en && body.name_vi
          ? { en: body.name_en, vi: body.name_vi }
          : undefined,
        category_id: body.category_id ? parseInt(body.category_id) : undefined,
        difficulty: body.difficulty,
        images, // Replace with new images
        video: body.video,
        muscle_group_ids,
        description: body.description_en && body.description_vi
          ? { en: body.description_en, vi: body.description_vi }
          : undefined,
      };
    } else {
      // No files, use body as-is (JSON)
      updateExerciseDto = body;
    }

    // Remove undefined fields (keep existing values)
    Object.keys(updateExerciseDto).forEach(
      (key) => updateExerciseDto[key] === undefined && delete updateExerciseDto[key]
    );

    return this.exercisesService.update(+id, updateExerciseDto);
  }

  /**
   * ========================================
   * IMAGE MANAGEMENT ENDPOINTS (Firebase Storage)
   * ========================================
   */

  @Post(':id/upload-images')
  @UseInterceptors(FilesInterceptor('images', 10))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Add images to existing exercise',
    description:
      'Upload and add new images to an existing exercise. Existing images will be kept unless replace=true.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Exercise ID',
    example: 1,
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['images'],
      properties: {
        images: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          description: 'Image files (max 10, each max 10MB)',
        },
        replace: {
          type: 'boolean',
          description: 'If true, replaces all existing images. If false, appends new images.',
          example: false,
        },
        captions: {
          type: 'string',
          description: 'JSON array of captions for each image',
          example: '["Caption 1","Caption 2"]',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Images uploaded successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Exercise not found',
  })
  async uploadImages(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Body('replace') replace?: string,
    @Body('captions') captionsJson?: string,
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('At least one image is required');
    }

    const exercise = await this.exercisesService.findOne(+id);
    const shouldReplace = replace === 'true' || replace === '1';

    // Parse captions if provided
    let captions: string[] | undefined;
    if (captionsJson) {
      try {
        captions = JSON.parse(captionsJson);
      } catch (error) {
        throw new BadRequestException('Invalid captions format. Must be JSON array.');
      }
    }

    let newImages;

    if (shouldReplace) {
      // Replace all images
      const oldImageUrls = exercise.images?.map((img) => img.url) || [];
      newImages = await this.uploadService.replaceExerciseImages(
        oldImageUrls,
        files,
        exercise.name.en,
        captions,
      );
    } else {
      // Append new images
      const uploadedImages = await this.uploadService.uploadExerciseImages(
        files,
        exercise.name.en,
        captions,
      );

      // Combine with existing images and re-order
      newImages = [...(exercise.images || []), ...uploadedImages].map(
        (img, index) => ({
          ...img,
          order: index + 1,
        }),
      );
    }

    return await this.exercisesService.update(+id, { images: newImages });
  }

  @Delete(':id/images')
  @ApiOperation({
    summary: 'Delete all images from exercise',
    description:
      'Delete all images from an exercise and remove files from Firebase Storage. The exercise will remain but without images.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Exercise ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Images deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Exercise not found',
  })
  async deleteAllImages(@Param('id') id: string) {
    const exercise = await this.exercisesService.findOne(+id);

    if (exercise.images && exercise.images.length > 0) {
      // Delete from Firebase Storage
      const imageUrls = exercise.images.map((img) => img.url);
      await this.uploadService.deleteExerciseImages(imageUrls);
    }

    // Update database - set images to null
    return await this.exercisesService.update(+id, { images: null });
  }

  @Patch(':id/images/reorder')
  @ApiOperation({
    summary: 'Reorder images',
    description:
      'Change the order of existing images without uploading new ones. Provide array of image orders.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Exercise ID',
    example: 1,
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['imageOrders'],
      properties: {
        imageOrders: {
          type: 'array',
          description:
            'Array of objects with current url and new order. All existing images must be included.',
          example: [
            { url: 'https://storage.../image1.jpg', order: 2 },
            { url: 'https://storage.../image2.jpg', order: 1 },
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Images reordered successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid image orders or missing images',
  })
  async reorderImages(
    @Param('id') id: string,
    @Body('imageOrders') imageOrders: { url: string; order: number; caption?: string }[],
  ) {
    if (!imageOrders || !Array.isArray(imageOrders)) {
      throw new BadRequestException('imageOrders must be an array');
    }

    const exercise = await this.exercisesService.findOne(+id);

    if (!exercise.images || exercise.images.length === 0) {
      throw new BadRequestException('Exercise has no images to reorder');
    }

    // Validate that all existing images are included
    const existingUrls = new Set(exercise.images.map((img) => img.url));
    const providedUrls = new Set(imageOrders.map((img) => img.url));

    if (existingUrls.size !== providedUrls.size) {
      throw new BadRequestException(
        'All existing images must be included in imageOrders',
      );
    }

    for (const url of existingUrls) {
      if (!providedUrls.has(url)) {
        throw new BadRequestException(`Missing image URL: ${url}`);
      }
    }

    // Sort by new order and update
    const reorderedImages = imageOrders.sort((a, b) => a.order - b.order);

    return await this.exercisesService.update(+id, { images: reorderedImages });
  }

  @Delete(':id/images/:imageUrl')
  @ApiOperation({
    summary: 'Delete specific image',
    description:
      'Delete a specific image from exercise by URL. The file will be removed from Firebase Storage. ' +
      'Remaining images will be automatically re-ordered.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Exercise ID',
    example: 1,
  })
  @ApiParam({
    name: 'imageUrl',
    type: String,
    description: 'Encoded image URL to delete',
    example: 'https%3A%2F%2Fstorage.googleapis.com%2Fbucket%2Fimage.jpg',
  })
  @ApiResponse({
    status: 200,
    description: 'Image deleted successfully. Remaining images re-ordered.',
    schema: {
      example: {
        id: 1,
        name: { en: 'Exercise', vi: 'Bài tập' },
        images: [
          { url: 'https://.../image-A.jpg', order: 1 },
          { url: 'https://.../image-C.jpg', order: 2 },
        ],
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Exercise or image not found',
  })
  async deleteSpecificImage(
    @Param('id') id: string,
    @Param('imageUrl') encodedImageUrl: string,
  ) {
    const imageUrl = decodeURIComponent(encodedImageUrl);
    const exercise = await this.exercisesService.findOne(+id);

    if (!exercise.images || exercise.images.length === 0) {
      throw new BadRequestException('Exercise has no images');
    }

    // Find the image
    const imageToDelete = exercise.images.find((img) => img.url === imageUrl);
    if (!imageToDelete) {
      throw new BadRequestException('Image not found in exercise');
    }

    // Delete from Firebase Storage
    await this.uploadService.deleteExerciseImages([imageUrl]);

    // Remove from array and re-order
    const remainingImages = exercise.images
      .filter((img) => img.url !== imageUrl)
      .map((img, index) => ({
        ...img,
        order: index + 1,
      }));

    return await this.exercisesService.update(+id, {
      images: remainingImages.length > 0 ? remainingImages : null,
    });
  }

  @Post(':id/images/add')
  @UseInterceptors(FilesInterceptor('imageFiles', 10))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Add images without replacing existing ones',
    description:
      'Add new images to exercise while keeping all existing images. ' +
      'New images will be appended with automatic ordering. ' +
      'This is the same as POST /:id/upload-images with replace=false, but more explicit.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Exercise ID',
    example: 1,
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['imageFiles'],
      properties: {
        imageFiles: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          description: 'Image files to add (max 10)',
        },
        captions: {
          type: 'string',
          example: '["Caption 1","Caption 2"]',
          description: 'JSON array of captions',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Images added successfully',
    schema: {
      example: {
        id: 1,
        images: [
          { url: 'https://.../existing-1.jpg', order: 1 },
          { url: 'https://.../existing-2.jpg', order: 2 },
          { url: 'https://.../new-1.jpg', order: 3 },
        ],
      },
    },
  })
  async addImages(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Body('captions') captionsJson?: string,
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('At least one image is required');
    }

    const exercise = await this.exercisesService.findOne(+id);

    let captions: string[] | undefined;
    if (captionsJson) {
      try {
        captions = JSON.parse(captionsJson);
      } catch (error) {
        throw new BadRequestException('Invalid captions format');
      }
    }

    // Upload new images
    const newImages = await this.uploadService.uploadExerciseImages(
      files,
      exercise.name.en,
      captions,
    );

    // Append to existing images with re-ordering
    const allImages = [...(exercise.images || []), ...newImages].map(
      (img, index) => ({
        ...img,
        order: index + 1,
      }),
    );

    return await this.exercisesService.update(+id, { images: allImages });
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete exercise',
    description: 'Delete an exercise by ID. Note: Exercise cannot be deleted if it is used in training programs.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Exercise ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Exercise deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Exercise not found',
  })
  remove(@Param('id') id: string) {
    return this.exercisesService.remove(+id);
  }
}

