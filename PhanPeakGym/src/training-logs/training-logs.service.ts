import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TrainingLog } from '../entities/training-log.entity';
import { CreateTrainingLogDto } from './dto/create-training-log.dto';
import { UpdateTrainingLogDto } from './dto/update-training-log.dto';

@Injectable()
export class TrainingLogsService {
  constructor(
    @InjectRepository(TrainingLog)
    private logsRepository: Repository<TrainingLog>,
  ) {}

  create(createLogDto: CreateTrainingLogDto): Promise<TrainingLog> {
    const log = this.logsRepository.create(createLogDto);
    return this.logsRepository.save(log);
  }

  findAll(): Promise<TrainingLog[]> {
    return this.logsRepository.find({
      relations: ['client', 'program_item', 'program_item.exercise'],
      order: { date: 'DESC' },
    });
  }

  findByClientId(clientId: number, options?: {
    startDate?: Date;
    endDate?: Date;
    completed?: boolean;
  }): Promise<TrainingLog[]> {
    const queryBuilder = this.logsRepository
      .createQueryBuilder('log')
      .leftJoinAndSelect('log.client', 'client')
      .leftJoinAndSelect('log.program_item', 'program_item')
      .leftJoinAndSelect('program_item.exercise', 'exercise')
      .where('log.client_id = :clientId', { clientId });

    if (options?.startDate) {
      queryBuilder.andWhere('log.date >= :startDate', { startDate: options.startDate });
    }

    if (options?.endDate) {
      queryBuilder.andWhere('log.date <= :endDate', { endDate: options.endDate });
    }

    if (options?.completed !== undefined) {
      queryBuilder.andWhere('log.completed = :completed', { completed: options.completed });
    }

    return queryBuilder.orderBy('log.date', 'DESC').getMany();
  }

  findOne(id: number): Promise<TrainingLog> {
    return this.logsRepository.findOne({
      where: { id },
      relations: ['client', 'program_item', 'program_item.exercise'],
    });
  }

  async update(id: number, updateLogDto: UpdateTrainingLogDto): Promise<TrainingLog> {
    await this.logsRepository.update(id, updateLogDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.logsRepository.delete(id);
  }
}

