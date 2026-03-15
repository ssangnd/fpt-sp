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
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { TrainingProgramsService } from './training-programs.service';
import { CreateTrainingProgramDto } from './dto/create-training-program.dto';
import { UpdateTrainingProgramDto } from './dto/update-training-program.dto';
import { CreateSectionDto } from './dto/create-section.dto';
import { UpdateSectionDto } from './dto/update-section.dto';
import { CreateProgramItemDto } from './dto/create-program-item.dto';
import { UpdateProgramItemDto } from './dto/update-program-item.dto';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';
import { CreateTemplateSectionDto } from './dto/create-template-section.dto';
import { UpdateTemplateSectionDto } from './dto/update-template-section.dto';
import { CreateTemplateItemDto } from './dto/create-template-item.dto';
import { UpdateTemplateItemDto } from './dto/update-template-item.dto';
import { CloneTemplateDto } from './dto/clone-template.dto';
import { CreateSectionWithItemsDto } from './dto/create-section-with-items.dto';
import { CreateTemplateSectionWithItemsDto } from './dto/create-template-section-with-items.dto';
import { UpdateSectionWithItemsDto } from './dto/update-section-with-items.dto';
import { UpdateTemplateSectionWithItemsDto } from './dto/update-template-section-with-items.dto';
import { FilterProgramsDto } from './dto/filter-programs.dto';

@ApiTags('training-programs')
@Controller('training-programs')
export class TrainingProgramsController {
  constructor(private readonly programsService: TrainingProgramsService) {}

  // ============================================
  // TRAINING PROGRAMS
  // ============================================
  @Post()
  @ApiOperation({ summary: 'Create a new training program' })
  @ApiBody({ type: CreateTrainingProgramDto })
  @ApiResponse({ status: 201, description: 'Training program created successfully' })
  create(@Body() createProgramDto: CreateTrainingProgramDto) {
    return this.programsService.create(createProgramDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all training programs or filter by user',
    description:
      'Returns all training programs if no filters provided, or filter by client_id, created_by (PT), or week. Supports sorting.',
  })
  @ApiQuery({
    name: 'client_id',
    required: false,
    type: Number,
    description: 'Filter by client ID (get programs for a specific client)',
  })
  @ApiQuery({
    name: 'created_by',
    required: false,
    type: Number,
    description: 'Filter by user ID who created the program (get programs created by a specific PT)',
  })
  @ApiQuery({
    name: 'user_name',
    required: false,
    type: String,
    description: 'Search by user name (client name or PT name, supports Vietnamese without diacritics). Example: "Nguyen" will match "Nguyễn"',
  })
  @ApiQuery({
    name: 'week',
    required: false,
    type: Number,
    description: 'Filter by week number',
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    enum: ['created_at', 'updated_at', 'week'],
    description: 'Sort by field (default: created_at)',
  })
  @ApiQuery({
    name: 'sortOrder',
    required: false,
    enum: ['ASC', 'DESC'],
    description: 'Sort order (default: DESC)',
  })
  @ApiResponse({
    status: 200,
    description: 'List of training programs with sections and items',
    schema: {
      example: [
        {
          id: 1,
          client_id: 1,
          created_by: 2,
          week: 1,
          description: 'Week 1 training program',
          client: { id: 1, full_name: 'Nguyen Van A' },
          created_by_user: { id: 2, full_name: 'John Trainer' },
          sections: [
            {
              id: 1,
              section_name: 'Warm-up',
              day_of_week: 'monday',
              section_order: 1,
              items: [],
            },
          ],
        },
      ],
    },
  })
  findAll(@Query() filterDto: FilterProgramsDto) {
    // If any filter parameter is provided, use filter method
    if (
      filterDto.client_id ||
      filterDto.created_by ||
      filterDto.user_name ||
      filterDto.week ||
      filterDto.sortBy ||
      filterDto.sortOrder
    ) {
      return this.programsService.findByUser(filterDto);
    }
    // Otherwise return all programs
    return this.programsService.findAll();
  }

  @Get('templates')
  @ApiOperation({
    summary: 'Get all training program templates',
    description: 'Returns all templates. Use ?activeOnly=true to get only active templates',
  })
  @ApiResponse({ status: 200, description: 'List of templates' })
  findAllTemplates(@Query('activeOnly') activeOnly?: string) {
    return this.programsService.findAllTemplates(activeOnly === 'true');
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get training program by ID',
    description: 'Returns training program with sections and items',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Training program ID' })
  @ApiResponse({ status: 200, description: 'Training program details' })
  @ApiResponse({ status: 404, description: 'Training program not found' })
  findOne(@Param('id') id: string) {
    return this.programsService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update training program' })
  @ApiParam({ name: 'id', type: Number, description: 'Training program ID' })
  @ApiBody({ type: UpdateTrainingProgramDto })
  @ApiResponse({ status: 200, description: 'Training program updated successfully' })
  update(@Param('id') id: string, @Body() updateProgramDto: UpdateTrainingProgramDto) {
    return this.programsService.update(+id, updateProgramDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete training program' })
  @ApiParam({ name: 'id', type: Number, description: 'Training program ID' })
  @ApiResponse({ status: 200, description: 'Training program deleted successfully' })
  remove(@Param('id') id: string) {
    return this.programsService.remove(+id);
  }

  // ============================================
  // TRAINING PROGRAM SECTIONS
  // ============================================
  @Post(':id/sections')
  @ApiOperation({
    summary: 'Create a new section in training program',
    description: 'Create a section like "ARMS + ABS + CALFS" or "Push + Pull"',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Training program ID' })
  @ApiBody({ type: CreateSectionDto })
  @ApiResponse({ status: 201, description: 'Section created successfully' })
  createSection(@Param('id') id: string, @Body() createSectionDto: CreateSectionDto) {
    return this.programsService.createSection({ ...createSectionDto, program_id: +id });
  }

  @Post(':id/sections-with-items')
  @ApiOperation({
    summary: 'Create section with exercises in one request',
    description:
      'Create a section and add all exercises at once. This is more efficient than creating section and items separately.',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Training program ID' })
  @ApiBody({
    type: CreateSectionWithItemsDto,
    examples: {
      example1: {
        summary: 'ARMS + ABS + CALFS section with exercises',
        value: {
          program_id: 1,
          section_name: 'ARMS + ABS + CALFS',
          day_of_week: 'monday',
          section_order: 1,
          items: [
            {
              exercise_id: 5,
              order: 1,
              sets: 2,
              reps: '10-12',
              rpe: 9,
              rir: 1,
              tempo: '2.0.1.0',
              note: 'Single',
              rest_seconds: 60,
            },
            {
              exercise_id: 8,
              order: 2,
              sets: 2,
              reps: '10-12',
              rpe: 9,
              rir: 1,
              tempo: '2.0.1.0',
              rest_seconds: 60,
            },
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Section with exercises created successfully',
    schema: {
      example: {
        id: 1,
        program_id: 1,
        section_name: 'ARMS + ABS + CALFS',
        day_of_week: 'monday',
        section_order: 1,
        items: [
          {
            id: 1,
            order: 1,
            sets: 2,
            reps: '10-12',
            exercise: { id: 5, name: { en: 'Dumbell Hammer Curl', vi: 'Cuốn tạ đơn Hammer' } },
          },
        ],
      },
    },
  })
  createSectionWithItems(
    @Param('id') id: string,
    @Body() createSectionDto: CreateSectionWithItemsDto,
  ) {
    return this.programsService.createSectionWithItems({
      ...createSectionDto,
      program_id: +id,
    });
  }

  @Patch(':id/sections-with-items/:sectionId')
  @ApiOperation({
    summary: 'Update section with exercises in one request',
    description:
      'Update section and all exercises at once. Items with id will be updated, items without id will be created, items not in the list will be deleted.',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Training program ID' })
  @ApiParam({ name: 'sectionId', type: Number, description: 'Section ID' })
  @ApiBody({
    type: UpdateSectionWithItemsDto,
    examples: {
      example1: {
        summary: 'Update section and modify exercises',
        value: {
          section_name: 'ARMS + ABS + CALFS (Updated)',
          section_order: 1,
          items: [
            {
              id: 1, // Update existing item
              exercise_id: 5,
              order: 1,
              sets: 3, // Changed from 2 to 3
              reps: '12-15', // Changed from 10-12
              rpe: 9,
              rir: 1,
              tempo: '2.0.1.0',
              note: 'Single',
              rest_seconds: 60,
            },
            {
              // New item (no id)
              exercise_id: 8,
              order: 2,
              sets: 2,
              reps: '10-12',
              rpe: 9,
              rir: 1,
              tempo: '2.0.1.0',
              rest_seconds: 60,
            },
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Section with exercises updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Section not found' })
  updateSectionWithItems(
    @Param('sectionId') sectionId: string,
    @Body() updateSectionDto: UpdateSectionWithItemsDto,
  ) {
    return this.programsService.updateSectionWithItems(+sectionId, updateSectionDto);
  }

  @Get(':id/sections')
  @ApiOperation({
    summary: 'Get all sections for a training program',
    description: 'Returns all sections with their items',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Training program ID' })
  @ApiResponse({ status: 200, description: 'List of sections' })
  getSections(@Param('id') id: string) {
    return this.programsService.findAllSections(+id);
  }

  @Get('sections/:sectionId')
  @ApiOperation({ summary: 'Get section by ID' })
  @ApiParam({ name: 'sectionId', type: Number, description: 'Section ID' })
  @ApiResponse({ status: 200, description: 'Section details' })
  @ApiResponse({ status: 404, description: 'Section not found' })
  getSectionById(@Param('sectionId') sectionId: string) {
    return this.programsService.findSectionById(+sectionId);
  }

  @Patch('sections/:sectionId')
  @ApiOperation({ summary: 'Update section' })
  @ApiParam({ name: 'sectionId', type: Number, description: 'Section ID' })
  @ApiBody({ type: UpdateSectionDto })
  @ApiResponse({ status: 200, description: 'Section updated successfully' })
  updateSection(
    @Param('sectionId') sectionId: string,
    @Body() updateSectionDto: UpdateSectionDto,
  ) {
    return this.programsService.updateSection(+sectionId, updateSectionDto);
  }

  @Delete('sections/:sectionId')
  @ApiOperation({ summary: 'Delete section' })
  @ApiParam({ name: 'sectionId', type: Number, description: 'Section ID' })
  @ApiResponse({ status: 200, description: 'Section deleted successfully' })
  removeSection(@Param('sectionId') sectionId: string) {
    return this.programsService.removeSection(+sectionId);
  }
  // ============================================
  // TRAINING PROGRAM ITEMS
  // ============================================
  @Post('sections/:sectionId/items')
  @ApiOperation({
    summary: 'Add exercise item to section',
    description: 'Add an exercise with sets, reps, RPE, RIR, tempo, and notes',
  })
  @ApiParam({ name: 'sectionId', type: Number, description: 'Section ID' })
  @ApiBody({ type: CreateProgramItemDto })
  @ApiResponse({ status: 201, description: 'Item created successfully' })
  createItem(
    @Param('sectionId') sectionId: string,
    @Body() createItemDto: CreateProgramItemDto,
  ) {
    return this.programsService.createItem({ ...createItemDto, section_id: +sectionId });
  }

  @Get('sections/:sectionId/items')
  @ApiOperation({
    summary: 'Get all items for a section',
    description: 'Returns all exercises in a section ordered by order field',
  })
  @ApiParam({ name: 'sectionId', type: Number, description: 'Section ID' })
  @ApiResponse({ status: 200, description: 'List of items' })
  getItems(@Param('sectionId') sectionId: string) {
    return this.programsService.findAllItems(+sectionId);
  }

  @Get('items/:itemId')
  @ApiOperation({ summary: 'Get item by ID' })
  @ApiParam({ name: 'itemId', type: Number, description: 'Item ID' })
  @ApiResponse({ status: 200, description: 'Item details' })
  @ApiResponse({ status: 404, description: 'Item not found' })
  getItemById(@Param('itemId') itemId: string) {
    return this.programsService.findItemById(+itemId);
  }

  @Patch('items/:itemId')
  @ApiOperation({ summary: 'Update item' })
  @ApiParam({ name: 'itemId', type: Number, description: 'Item ID' })
  @ApiBody({ type: UpdateProgramItemDto })
  @ApiResponse({ status: 200, description: 'Item updated successfully' })
  updateItem(
    @Param('itemId') itemId: string,
    @Body() updateItemDto: UpdateProgramItemDto,
  ) {
    return this.programsService.updateItem(+itemId, updateItemDto);
  }

  @Delete('items/:itemId')
  @ApiOperation({ summary: 'Delete item' })
  @ApiParam({ name: 'itemId', type: Number, description: 'Item ID' })
  @ApiResponse({ status: 200, description: 'Item deleted successfully' })
  removeItem(@Param('itemId') itemId: string) {
    return this.programsService.removeItem(+itemId);
  }

  // ============================================
  // LEGACY ENDPOINTS (for backward compatibility)
  // ============================================
  @Get(':id/items')
  @ApiOperation({
    summary: '[DEPRECATED] Get all items for a training program',
    description: 'This endpoint is deprecated. Use GET /sections/:sectionId/items instead.',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Training program ID' })
  @ApiResponse({ status: 200, description: 'List of items (deprecated)' })
  getItemsLegacy(@Param('id') id: string) {
    return this.programsService.getItems(+id);
  }

  // ============================================
  // TRAINING PROGRAM TEMPLATES
  // ============================================
  @Post('templates')
  @ApiOperation({
    summary: 'Create a new training program template',
    description: 'Create a reusable template that can be assigned to multiple clients',
  })
  @ApiBody({ type: CreateTemplateDto })
  @ApiResponse({ status: 201, description: 'Template created successfully' })
  createTemplate(@Body() createTemplateDto: CreateTemplateDto) {
    return this.programsService.createTemplate(createTemplateDto);
  }

  @Get('templates/:id')
  @ApiOperation({
    summary: 'Get template by ID',
    description: 'Returns template with sections and items',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Template ID' })
  @ApiResponse({ status: 200, description: 'Template details' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  findTemplateById(@Param('id') id: string) {
    return this.programsService.findTemplateById(+id);
  }

  @Patch('templates/:id')
  @ApiOperation({ summary: 'Update template' })
  @ApiParam({ name: 'id', type: Number, description: 'Template ID' })
  @ApiBody({ type: UpdateTemplateDto })
  @ApiResponse({ status: 200, description: 'Template updated successfully' })
  updateTemplate(@Param('id') id: string, @Body() updateTemplateDto: UpdateTemplateDto) {
    return this.programsService.updateTemplate(+id, updateTemplateDto);
  }

  @Delete('templates/:id')
  @ApiOperation({ summary: 'Delete template' })
  @ApiParam({ name: 'id', type: Number, description: 'Template ID' })
  @ApiResponse({ status: 200, description: 'Template deleted successfully' })
  removeTemplate(@Param('id') id: string) {
    return this.programsService.removeTemplate(+id);
  }

  @Post('templates/:id/clone')
  @ApiOperation({
    summary: 'Clone template to create program for client',
    description: 'Creates a new training program from a template and assigns it to a client',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Template ID' })
  @ApiBody({ type: CloneTemplateDto })
  @ApiResponse({ status: 201, description: 'Program created from template successfully' })
  cloneTemplate(@Param('id') id: string, @Body() cloneDto: CloneTemplateDto) {
    return this.programsService.cloneTemplateToProgram({
      ...cloneDto,
      template_id: +id,
    });
  }

  // ============================================
  // TEMPLATE SECTIONS
  // ============================================
  @Post('templates/:id/sections')
  @ApiOperation({ summary: 'Create section in template' })
  @ApiParam({ name: 'id', type: Number, description: 'Template ID' })
  @ApiBody({ type: CreateTemplateSectionDto })
  @ApiResponse({ status: 201, description: 'Section created successfully' })
  createTemplateSection(
    @Param('id') id: string,
    @Body() createSectionDto: CreateTemplateSectionDto,
  ) {
    return this.programsService.createTemplateSection({
      ...createSectionDto,
      template_id: +id,
    });
  }

  @Post('templates/:id/sections-with-items')
  @ApiOperation({
    summary: 'Create template section with exercises in one request',
    description:
      'Create a template section and add all exercises at once. This is more efficient than creating section and items separately.',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Template ID' })
  @ApiBody({
    type: CreateTemplateSectionWithItemsDto,
    examples: {
      example1: {
        summary: 'ARMS + ABS + CALFS template section with exercises',
        value: {
          template_id: 1,
          section_name: 'ARMS + ABS + CALFS',
          day_of_week: 'monday',
          section_order: 1,
          items: [
            {
              exercise_id: 5,
              order: 1,
              sets: 2,
              reps: '10-12',
              rpe: 9,
              rir: 1,
              tempo: '2.0.1.0',
              note: 'Single',
              rest_seconds: 60,
            },
            {
              exercise_id: 8,
              order: 2,
              sets: 2,
              reps: '10-12',
              rpe: 9,
              rir: 1,
              tempo: '2.0.1.0',
              rest_seconds: 60,
            },
            {
              exercise_id: 12,
              order: 3,
              sets: 2,
              reps: '6-8',
              rpe: 9,
              rir: 1,
              tempo: '2.0.1.0',
              rest_seconds: 60,
            },
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Template section with exercises created successfully',
    schema: {
      example: {
        id: 1,
        template_id: 1,
        section_name: 'ARMS + ABS + CALFS',
        day_of_week: 'monday',
        section_order: 1,
        items: [
          {
            id: 1,
            order: 1,
            sets: 2,
            reps: '10-12',
            exercise: { id: 5, name: { en: 'Dumbell Hammer Curl', vi: 'Cuốn tạ đơn Hammer' } },
          },
        ],
      },
    },
  })
  createTemplateSectionWithItems(
    @Param('id') id: string,
    @Body() createSectionDto: CreateTemplateSectionWithItemsDto,
  ) {
    return this.programsService.createTemplateSectionWithItems({
      ...createSectionDto,
      template_id: +id,
    });
  }

  @Patch('templates/:id/sections-with-items/:sectionId')
  @ApiOperation({
    summary: 'Update template section with exercises in one request',
    description:
      'Update template section and all exercises at once. Items with id will be updated, items without id will be created, items not in the list will be deleted.',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Template ID' })
  @ApiParam({ name: 'sectionId', type: Number, description: 'Template section ID' })
  @ApiBody({
    type: UpdateTemplateSectionWithItemsDto,
    examples: {
      example1: {
        summary: 'Update template section and modify exercises',
        value: {
          section_name: 'ARMS + ABS + CALFS (Updated)',
          section_order: 1,
          items: [
            {
              id: 10, // Update existing item
              exercise_id: 5,
              order: 1,
              sets: 3, // Changed from 2 to 3
              reps: '12-15', // Changed from 10-12
              rpe: 9,
              rir: 1,
              tempo: '2.0.1.0',
              note: 'Single',
              rest_seconds: 60,
            },
            {
              // New item (no id)
              exercise_id: 8,
              order: 2,
              sets: 2,
              reps: '10-12',
              rpe: 9,
              rir: 1,
              tempo: '2.0.1.0',
              rest_seconds: 60,
            },
            {
              id: 11, // Update existing item
              exercise_id: 2,
              order: 3,
              sets: 2,
              reps: '10-12',
              rpe: 9,
              rir: 1,
              tempo: '2.0.1.0',
              rest_seconds: 60,
            },
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Template section with exercises updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Template section not found' })
  updateTemplateSectionWithItems(
    @Param('sectionId') sectionId: string,
    @Body() updateSectionDto: UpdateTemplateSectionWithItemsDto,
  ) {
    return this.programsService.updateTemplateSectionWithItems(+sectionId, updateSectionDto);
  }

  @Get('templates/:id/sections')
  @ApiOperation({ summary: 'Get all sections for a template' })
  @ApiParam({ name: 'id', type: Number, description: 'Template ID' })
  @ApiResponse({ status: 200, description: 'List of sections' })
  getTemplateSections(@Param('id') id: string) {
    return this.programsService.findAllTemplateSections(+id);
  }

  @Get('template-sections/:sectionId')
  @ApiOperation({ summary: 'Get template section by ID' })
  @ApiParam({ name: 'sectionId', type: Number, description: 'Template section ID' })
  @ApiResponse({ status: 200, description: 'Section details' })
  getTemplateSectionById(@Param('sectionId') sectionId: string) {
    return this.programsService.findTemplateSectionById(+sectionId);
  }

  @Patch('template-sections/:sectionId')
  @ApiOperation({ summary: 'Update template section' })
  @ApiParam({ name: 'sectionId', type: Number, description: 'Template section ID' })
  @ApiBody({ type: UpdateTemplateSectionDto })
  @ApiResponse({ status: 200, description: 'Section updated successfully' })
  updateTemplateSection(
    @Param('sectionId') sectionId: string,
    @Body() updateSectionDto: UpdateTemplateSectionDto,
  ) {
    return this.programsService.updateTemplateSection(+sectionId, updateSectionDto);
  }

  @Delete('template-sections/:sectionId')
  @ApiOperation({ summary: 'Delete template section' })
  @ApiParam({ name: 'sectionId', type: Number, description: 'Template section ID' })
  @ApiResponse({ status: 200, description: 'Section deleted successfully' })
  removeTemplateSection(@Param('sectionId') sectionId: string) {
    return this.programsService.removeTemplateSection(+sectionId);
  }

  // ============================================
  // TEMPLATE ITEMS
  // ============================================
  @Post('template-sections/:sectionId/items')
  @ApiOperation({ summary: 'Add exercise item to template section' })
  @ApiParam({ name: 'sectionId', type: Number, description: 'Template section ID' })
  @ApiBody({ type: CreateTemplateItemDto })
  @ApiResponse({ status: 201, description: 'Item created successfully' })
  createTemplateItem(
    @Param('sectionId') sectionId: string,
    @Body() createItemDto: CreateTemplateItemDto,
  ) {
    return this.programsService.createTemplateItem({
      ...createItemDto,
      template_section_id: +sectionId,
    });
  }

  @Get('template-sections/:sectionId/items')
  @ApiOperation({ summary: 'Get all items for a template section' })
  @ApiParam({ name: 'sectionId', type: Number, description: 'Template section ID' })
  @ApiResponse({ status: 200, description: 'List of items' })
  getTemplateItems(@Param('sectionId') sectionId: string) {
    return this.programsService.findAllTemplateItems(+sectionId);
  }

  @Get('template-items/:itemId')
  @ApiOperation({ summary: 'Get template item by ID' })
  @ApiParam({ name: 'itemId', type: Number, description: 'Template item ID' })
  @ApiResponse({ status: 200, description: 'Item details' })
  getTemplateItemById(@Param('itemId') itemId: string) {
    return this.programsService.findTemplateItemById(+itemId);
  }

  @Patch('template-items/:itemId')
  @ApiOperation({ summary: 'Update template item' })
  @ApiParam({ name: 'itemId', type: Number, description: 'Template item ID' })
  @ApiBody({ type: UpdateTemplateItemDto })
  @ApiResponse({ status: 200, description: 'Item updated successfully' })
  updateTemplateItem(
    @Param('itemId') itemId: string,
    @Body() updateItemDto: UpdateTemplateItemDto,
  ) {
    return this.programsService.updateTemplateItem(+itemId, updateItemDto);
  }

  @Delete('template-items/:itemId')
  @ApiOperation({ summary: 'Delete template item' })
  @ApiParam({ name: 'itemId', type: Number, description: 'Template item ID' })
  @ApiResponse({ status: 200, description: 'Item deleted successfully' })
  removeTemplateItem(@Param('itemId') itemId: string) {
    return this.programsService.removeTemplateItem(+itemId);
  }
}

