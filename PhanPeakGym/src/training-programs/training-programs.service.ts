import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TrainingProgram } from '../entities/training-program.entity';
import { TrainingProgramSection } from '../entities/training-program-section.entity';
import { TrainingProgramItem } from '../entities/training-program-item.entity';
import { TrainingProgramTemplate } from '../entities/training-program-template.entity';
import { TrainingProgramTemplateSection } from '../entities/training-program-template-section.entity';
import { TrainingProgramTemplateItem } from '../entities/training-program-template-item.entity';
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

@Injectable()
export class TrainingProgramsService {
  constructor(
    @InjectRepository(TrainingProgram)
    private programsRepository: Repository<TrainingProgram>,
    @InjectRepository(TrainingProgramSection)
    private sectionsRepository: Repository<TrainingProgramSection>,
    @InjectRepository(TrainingProgramItem)
    private itemsRepository: Repository<TrainingProgramItem>,
    @InjectRepository(TrainingProgramTemplate)
    private templatesRepository: Repository<TrainingProgramTemplate>,
    @InjectRepository(TrainingProgramTemplateSection)
    private templateSectionsRepository: Repository<TrainingProgramTemplateSection>,
    @InjectRepository(TrainingProgramTemplateItem)
    private templateItemsRepository: Repository<TrainingProgramTemplateItem>,
  ) {}

  // ============================================
  // TRAINING PROGRAMS
  // ============================================
  create(createProgramDto: CreateTrainingProgramDto): Promise<TrainingProgram> {
    const program = this.programsRepository.create(createProgramDto);
    return this.programsRepository.save(program);
  }

  findAll(): Promise<TrainingProgram[]> {
    return this.programsRepository.find({
      relations: [
        'client',
        'created_by_user',
        'sections',
        'sections.items',
        'sections.items.exercise',
      ],
      order: {
        sections: { section_order: 'ASC', items: { order: 'ASC' } },
      },
    });
  }

  async findByUser(filterDto: {
    client_id?: number;
    created_by?: number;
    user_name?: string;
    week?: number;
    sortBy?: string;
    sortOrder?: string;
  }): Promise<TrainingProgram[]> {
    const {
      client_id,
      created_by,
      user_name,
      week,
      sortBy = 'created_at',
      sortOrder = 'DESC',
    } = filterDto;

    const queryBuilder = this.programsRepository
      .createQueryBuilder('program')
      .leftJoinAndSelect('program.client', 'client')
      .leftJoinAndSelect('program.created_by_user', 'created_by_user')
      .leftJoinAndSelect('program.sections', 'sections')
      .leftJoinAndSelect('sections.items', 'items')
      .leftJoinAndSelect('items.exercise', 'exercise');

    // Apply filters
    if (client_id) {
      queryBuilder.andWhere('program.client_id = :client_id', { client_id });
    }

    if (created_by) {
      queryBuilder.andWhere('program.created_by = :created_by', { created_by });
    }

    if (user_name) {
      // Search by client name or PT name with Vietnamese unaccent support
      // Example: "Nguyen" will match "Nguyễn" in both client and PT names
      queryBuilder.andWhere(
        '(unaccent_vietnamese(LOWER(client.full_name)) LIKE unaccent_vietnamese(LOWER(:user_name)) OR unaccent_vietnamese(LOWER(created_by_user.full_name)) LIKE unaccent_vietnamese(LOWER(:user_name)))',
        {
          user_name: `%${user_name}%`,
        },
      );
    }

    if (week) {
      queryBuilder.andWhere('program.week = :week', { week });
    }

    // Apply sorting
    const sortField = `program.${sortBy}`;
    queryBuilder.orderBy(sortField, sortOrder as 'ASC' | 'DESC');

    // Order sections and items
    queryBuilder.addOrderBy('sections.section_order', 'ASC');
    queryBuilder.addOrderBy('items.order', 'ASC');

    return queryBuilder.getMany();
  }

  findOne(id: number): Promise<TrainingProgram> {
    return this.programsRepository.findOne({
      where: { id },
      relations: [
        'client',
        'created_by_user',
        'sections',
        'sections.items',
        'sections.items.exercise',
      ],
      order: {
        sections: { section_order: 'ASC', items: { order: 'ASC' } },
      },
    });
  }

  async update(
    id: number,
    updateProgramDto: UpdateTrainingProgramDto,
  ): Promise<TrainingProgram> {
    await this.programsRepository.update(id, updateProgramDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.programsRepository.delete(id);
  }

  // ============================================
  // TRAINING PROGRAM SECTIONS
  // ============================================
  async createSection(createSectionDto: CreateSectionDto): Promise<TrainingProgramSection> {
    // Verify program exists
    const program = await this.programsRepository.findOne({
      where: { id: createSectionDto.program_id },
    });
    if (!program) {
      throw new NotFoundException(
        `Training program with ID ${createSectionDto.program_id} not found`,
      );
    }

    const section = this.sectionsRepository.create(createSectionDto);
    return this.sectionsRepository.save(section);
  }

  async findAllSections(programId: number): Promise<TrainingProgramSection[]> {
    return this.sectionsRepository.find({
      where: { program_id: programId },
      relations: ['items', 'items.exercise'],
      order: { section_order: 'ASC', items: { order: 'ASC' } },
    });
  }

  async findSectionById(id: number): Promise<TrainingProgramSection> {
    const section = await this.sectionsRepository.findOne({
      where: { id },
      relations: ['items', 'items.exercise'],
      order: { items: { order: 'ASC' } },
    });
    if (!section) {
      throw new NotFoundException(`Section with ID ${id} not found`);
    }
    return section;
  }

  async updateSection(
    id: number,
    updateSectionDto: UpdateSectionDto,
  ): Promise<TrainingProgramSection> {
    await this.sectionsRepository.update(id, updateSectionDto);
    return this.findSectionById(id);
  }

  async removeSection(id: number): Promise<void> {
    await this.sectionsRepository.delete(id);
  }

  async createSectionWithItems(
    createSectionDto: CreateSectionWithItemsDto,
  ): Promise<TrainingProgramSection> {
    // Verify program exists
    const program = await this.programsRepository.findOne({
      where: { id: createSectionDto.program_id },
    });
    if (!program) {
      throw new NotFoundException(
        `Training program with ID ${createSectionDto.program_id} not found`,
      );
    }

    // Create section
    const section = this.sectionsRepository.create({
      program_id: createSectionDto.program_id,
      section_name: createSectionDto.section_name,
      day_of_week: createSectionDto.day_of_week,
      section_order: createSectionDto.section_order ?? 0,
    });
    const savedSection = await this.sectionsRepository.save(section);

    // Create items
    for (const itemDto of createSectionDto.items) {
      const item = this.itemsRepository.create({
        section_id: savedSection.id,
        exercise_id: itemDto.exercise_id,
        order: itemDto.order,
        sets: itemDto.sets,
        reps: itemDto.reps,
        rpe: itemDto.rpe,
        rir: itemDto.rir,
        tempo: itemDto.tempo,
        note: itemDto.note,
        rest_seconds: itemDto.rest_seconds ?? 60,
      });
      await this.itemsRepository.save(item);
    }

    // Return section with items
    return this.findSectionById(savedSection.id);
  }

  async updateSectionWithItems(
    sectionId: number,
    updateSectionDto: UpdateSectionWithItemsDto,
  ): Promise<TrainingProgramSection> {
    // Get existing section
    const section = await this.findSectionById(sectionId);

    // Update section fields if provided
    if (
      updateSectionDto.section_name !== undefined ||
      updateSectionDto.day_of_week !== undefined ||
      updateSectionDto.section_order !== undefined
    ) {
      await this.sectionsRepository.update(sectionId, {
        section_name: updateSectionDto.section_name,
        day_of_week: updateSectionDto.day_of_week,
        section_order: updateSectionDto.section_order,
      });
    }

    // Update items if provided
    if (updateSectionDto.items && updateSectionDto.items.length > 0) {
      // Get existing items
      const existingItems = await this.itemsRepository.find({
        where: { section_id: sectionId },
      });

      const existingItemIds = existingItems.map((item) => item.id);
      const updateItemIds = updateSectionDto.items
        .map((item) => item.id)
        .filter((id) => id !== undefined) as number[];

      // Delete items that are not in the update list
      const itemsToDelete = existingItemIds.filter((id) => !updateItemIds.includes(id));
      if (itemsToDelete.length > 0) {
        await this.itemsRepository.delete(itemsToDelete);
      }

      // Update or create items
      for (const itemDto of updateSectionDto.items) {
        if (itemDto.id && existingItemIds.includes(itemDto.id)) {
          // Update existing item
          await this.itemsRepository.update(itemDto.id, {
            exercise_id: itemDto.exercise_id,
            order: itemDto.order,
            sets: itemDto.sets,
            reps: itemDto.reps,
            rpe: itemDto.rpe,
            rir: itemDto.rir,
            tempo: itemDto.tempo,
            note: itemDto.note,
            rest_seconds: itemDto.rest_seconds,
          });
        } else {
          // Create new item
          const newItem = this.itemsRepository.create({
            section_id: sectionId,
            exercise_id: itemDto.exercise_id!,
            order: itemDto.order!,
            sets: itemDto.sets!,
            reps: itemDto.reps!,
            rpe: itemDto.rpe,
            rir: itemDto.rir,
            tempo: itemDto.tempo,
            note: itemDto.note,
            rest_seconds: itemDto.rest_seconds ?? 60,
          });
          await this.itemsRepository.save(newItem);
        }
      }
    }

    // Return updated section with items
    return this.findSectionById(sectionId);
  }

  // ============================================
  // TRAINING PROGRAM ITEMS
  // ============================================
  async createItem(createItemDto: CreateProgramItemDto): Promise<TrainingProgramItem> {
    // Verify section exists
    const section = await this.sectionsRepository.findOne({
      where: { id: createItemDto.section_id },
    });
    if (!section) {
      throw new NotFoundException(`Section with ID ${createItemDto.section_id} not found`);
    }

    const item = this.itemsRepository.create(createItemDto);
    return this.itemsRepository.save(item);
  }

  async findAllItems(sectionId: number): Promise<TrainingProgramItem[]> {
    return this.itemsRepository.find({
      where: { section_id: sectionId },
      relations: ['exercise', 'section'],
      order: { order: 'ASC' },
    });
  }

  async findItemById(id: number): Promise<TrainingProgramItem> {
    const item = await this.itemsRepository.findOne({
      where: { id },
      relations: ['exercise', 'section'],
    });
    if (!item) {
      throw new NotFoundException(`Item with ID ${id} not found`);
    }
    return item;
  }

  async updateItem(
    id: number,
    updateItemDto: UpdateProgramItemDto,
  ): Promise<TrainingProgramItem> {
    await this.itemsRepository.update(id, updateItemDto);
    return this.findItemById(id);
  }

  async removeItem(id: number): Promise<void> {
    await this.itemsRepository.delete(id);
  }

  // Legacy method for backward compatibility (deprecated)
  async getItems(programId: number): Promise<TrainingProgramItem[]> {
    // Get all items from all sections of the program
    const sections = await this.findAllSections(programId);
    const allItems: TrainingProgramItem[] = [];
    sections.forEach((section) => {
      allItems.push(...section.items);
    });
    return allItems;
  }

  // ============================================
  // TRAINING PROGRAM TEMPLATES
  // ============================================
  createTemplate(createTemplateDto: CreateTemplateDto): Promise<TrainingProgramTemplate> {
    const template = this.templatesRepository.create(createTemplateDto);
    return this.templatesRepository.save(template);
  }

  findAllTemplates(activeOnly: boolean = false): Promise<TrainingProgramTemplate[]> {
    const queryBuilder = this.templatesRepository
      .createQueryBuilder('template')
      .leftJoinAndSelect('template.created_by_user', 'created_by_user')
      .leftJoinAndSelect('template.sections', 'sections')
      .leftJoinAndSelect('sections.items', 'items')
      .leftJoinAndSelect('items.exercise', 'exercise');

    if (activeOnly) {
      queryBuilder.where('template.is_active = :isActive', { isActive: true });
    }

    queryBuilder
      .orderBy('sections.section_order', 'ASC')
      .addOrderBy('items.order', 'ASC');

    return queryBuilder.getMany();
  }

  async findTemplateById(id: number): Promise<TrainingProgramTemplate> {
    const template = await this.templatesRepository.findOne({
      where: { id },
      relations: [
        'created_by_user',
        'sections',
        'sections.items',
        'sections.items.exercise',
      ],
      order: {
        sections: { section_order: 'ASC', items: { order: 'ASC' } },
      },
    });
    if (!template) {
      throw new NotFoundException(`Template with ID ${id} not found`);
    }
    return template;
  }

  async updateTemplate(
    id: number,
    updateTemplateDto: UpdateTemplateDto,
  ): Promise<TrainingProgramTemplate> {
    await this.templatesRepository.update(id, updateTemplateDto);
    return this.findTemplateById(id);
  }

  async removeTemplate(id: number): Promise<void> {
    await this.templatesRepository.delete(id);
  }

  // ============================================
  // TRAINING PROGRAM TEMPLATE SECTIONS
  // ============================================
  async createTemplateSection(
    createSectionDto: CreateTemplateSectionDto,
  ): Promise<TrainingProgramTemplateSection> {
    // Verify template exists
    const template = await this.templatesRepository.findOne({
      where: { id: createSectionDto.template_id },
    });
    if (!template) {
      throw new NotFoundException(
        `Template with ID ${createSectionDto.template_id} not found`,
      );
    }

    const section = this.templateSectionsRepository.create(createSectionDto);
    return this.templateSectionsRepository.save(section);
  }

  async findAllTemplateSections(
    templateId: number,
  ): Promise<TrainingProgramTemplateSection[]> {
    return this.templateSectionsRepository.find({
      where: { template_id: templateId },
      relations: ['items', 'items.exercise'],
      order: { section_order: 'ASC', items: { order: 'ASC' } },
    });
  }

  async findTemplateSectionById(
    id: number,
  ): Promise<TrainingProgramTemplateSection> {
    const section = await this.templateSectionsRepository.findOne({
      where: { id },
      relations: ['items', 'items.exercise'],
      order: { items: { order: 'ASC' } },
    });
    if (!section) {
      throw new NotFoundException(`Template section with ID ${id} not found`);
    }
    return section;
  }

  async updateTemplateSection(
    id: number,
    updateSectionDto: UpdateTemplateSectionDto,
  ): Promise<TrainingProgramTemplateSection> {
    await this.templateSectionsRepository.update(id, updateSectionDto);
    return this.findTemplateSectionById(id);
  }

  async removeTemplateSection(id: number): Promise<void> {
    await this.templateSectionsRepository.delete(id);
  }

  async createTemplateSectionWithItems(
    createSectionDto: CreateTemplateSectionWithItemsDto,
  ): Promise<TrainingProgramTemplateSection> {
    // Verify template exists
    const template = await this.templatesRepository.findOne({
      where: { id: createSectionDto.template_id },
    });
    if (!template) {
      throw new NotFoundException(
        `Template with ID ${createSectionDto.template_id} not found`,
      );
    }

    // Create template section
    const section = this.templateSectionsRepository.create({
      template_id: createSectionDto.template_id,
      section_name: createSectionDto.section_name,
      day_of_week: createSectionDto.day_of_week,
      section_order: createSectionDto.section_order ?? 0,
    });
    const savedSection = await this.templateSectionsRepository.save(section);

    // Create template items
    for (const itemDto of createSectionDto.items) {
      const item = this.templateItemsRepository.create({
        template_section_id: savedSection.id,
        exercise_id: itemDto.exercise_id,
        order: itemDto.order,
        sets: itemDto.sets,
        reps: itemDto.reps,
        rpe: itemDto.rpe,
        rir: itemDto.rir,
        tempo: itemDto.tempo,
        note: itemDto.note,
        rest_seconds: itemDto.rest_seconds ?? 60,
      });
      await this.templateItemsRepository.save(item);
    }

    // Return section with items
    return this.findTemplateSectionById(savedSection.id);
  }

  async updateTemplateSectionWithItems(
    sectionId: number,
    updateSectionDto: UpdateTemplateSectionWithItemsDto,
  ): Promise<TrainingProgramTemplateSection> {
    // Get existing template section
    const section = await this.findTemplateSectionById(sectionId);

    // Update section fields if provided
    if (
      updateSectionDto.section_name !== undefined ||
      updateSectionDto.day_of_week !== undefined ||
      updateSectionDto.section_order !== undefined
    ) {
      await this.templateSectionsRepository.update(sectionId, {
        section_name: updateSectionDto.section_name,
        day_of_week: updateSectionDto.day_of_week,
        section_order: updateSectionDto.section_order,
      });
    }

    // Update items if provided
    if (updateSectionDto.items && updateSectionDto.items.length > 0) {
      // Get existing items
      const existingItems = await this.templateItemsRepository.find({
        where: { template_section_id: sectionId },
      });

      const existingItemIds = existingItems.map((item) => item.id);
      const updateItemIds = updateSectionDto.items
        .map((item) => item.id)
        .filter((id) => id !== undefined) as number[];

      // Delete items that are not in the update list
      const itemsToDelete = existingItemIds.filter((id) => !updateItemIds.includes(id));
      if (itemsToDelete.length > 0) {
        await this.templateItemsRepository.delete(itemsToDelete);
      }

      // Update or create items
      for (const itemDto of updateSectionDto.items) {
        if (itemDto.id && existingItemIds.includes(itemDto.id)) {
          // Update existing item
          await this.templateItemsRepository.update(itemDto.id, {
            exercise_id: itemDto.exercise_id,
            order: itemDto.order,
            sets: itemDto.sets,
            reps: itemDto.reps,
            rpe: itemDto.rpe,
            rir: itemDto.rir,
            tempo: itemDto.tempo,
            note: itemDto.note,
            rest_seconds: itemDto.rest_seconds,
          });
        } else {
          // Create new item
          const newItem = this.templateItemsRepository.create({
            template_section_id: sectionId,
            exercise_id: itemDto.exercise_id!,
            order: itemDto.order!,
            sets: itemDto.sets!,
            reps: itemDto.reps!,
            rpe: itemDto.rpe,
            rir: itemDto.rir,
            tempo: itemDto.tempo,
            note: itemDto.note,
            rest_seconds: itemDto.rest_seconds ?? 60,
          });
          await this.templateItemsRepository.save(newItem);
        }
      }
    }

    // Return updated section with items
    return this.findTemplateSectionById(sectionId);
  }

  // ============================================
  // TRAINING PROGRAM TEMPLATE ITEMS
  // ============================================
  async createTemplateItem(
    createItemDto: CreateTemplateItemDto,
  ): Promise<TrainingProgramTemplateItem> {
    // Verify template section exists
    const section = await this.templateSectionsRepository.findOne({
      where: { id: createItemDto.template_section_id },
    });
    if (!section) {
      throw new NotFoundException(
        `Template section with ID ${createItemDto.template_section_id} not found`,
      );
    }

    const item = this.templateItemsRepository.create(createItemDto);
    return this.templateItemsRepository.save(item);
  }

  async findAllTemplateItems(
    templateSectionId: number,
  ): Promise<TrainingProgramTemplateItem[]> {
    return this.templateItemsRepository.find({
      where: { template_section_id: templateSectionId },
      relations: ['exercise', 'template_section'],
      order: { order: 'ASC' },
    });
  }

  async findTemplateItemById(id: number): Promise<TrainingProgramTemplateItem> {
    const item = await this.templateItemsRepository.findOne({
      where: { id },
      relations: ['exercise', 'template_section'],
    });
    if (!item) {
      throw new NotFoundException(`Template item with ID ${id} not found`);
    }
    return item;
  }

  async updateTemplateItem(
    id: number,
    updateItemDto: UpdateTemplateItemDto,
  ): Promise<TrainingProgramTemplateItem> {
    await this.templateItemsRepository.update(id, updateItemDto);
    return this.findTemplateItemById(id);
  }

  async removeTemplateItem(id: number): Promise<void> {
    await this.templateItemsRepository.delete(id);
  }

  // ============================================
  // CLONE TEMPLATE TO PROGRAM
  // ============================================
  async cloneTemplateToProgram(
    cloneDto: CloneTemplateDto,
  ): Promise<TrainingProgram> {
    // Get template with all relations
    const template = await this.findTemplateById(cloneDto.template_id);

    // Create program from template
    const program = this.programsRepository.create({
      client_id: cloneDto.client_id,
      created_by: cloneDto.created_by,
      template_id: template.id,
      week: cloneDto.week ?? template.week,
      description: cloneDto.description ?? template.description,
    });
    const savedProgram = await this.programsRepository.save(program);

    // Clone sections and items
    for (const templateSection of template.sections) {
      // Create section
      const section = this.sectionsRepository.create({
        program_id: savedProgram.id,
        section_name: templateSection.section_name,
        day_of_week: templateSection.day_of_week,
        section_order: templateSection.section_order,
      });
      const savedSection = await this.sectionsRepository.save(section);

      // Clone items
      for (const templateItem of templateSection.items) {
        const item = this.itemsRepository.create({
          section_id: savedSection.id,
          exercise_id: templateItem.exercise_id,
          order: templateItem.order,
          sets: templateItem.sets,
          reps: templateItem.reps,
          rpe: templateItem.rpe,
          rir: templateItem.rir,
          tempo: templateItem.tempo,
          note: templateItem.note,
          rest_seconds: templateItem.rest_seconds,
        });
        await this.itemsRepository.save(item);
      }
    }

    return this.findOne(savedProgram.id);
  }
}

