import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Checkin } from '../entities/checkin.entity';
import { CreateCheckinDto } from './dto/create-checkin.dto';
import { UpdateCheckinDto } from './dto/update-checkin.dto';

@Injectable()
export class CheckinsService {
  constructor(
    @InjectRepository(Checkin)
    private checkinsRepository: Repository<Checkin>,
  ) {}

  create(createCheckinDto: CreateCheckinDto): Promise<Checkin> {
    const checkin = this.checkinsRepository.create(createCheckinDto);
    return this.checkinsRepository.save(checkin);
  }

  findAll(): Promise<Checkin[]> {
    return this.checkinsRepository.find({
      relations: ['client'],
      order: {
        created_at: 'DESC',
      },
    });
  }

  findByClient(clientId: number): Promise<Checkin[]> {
    return this.checkinsRepository.find({
      where: { client_id: clientId },
      relations: ['client'],
      order: {
        created_at: 'DESC',
      },
    });
  }

  findOne(id: number): Promise<Checkin> {
    return this.checkinsRepository.findOne({
      where: { id },
      relations: ['client'],
    });
  }

  async update(id: number, updateCheckinDto: UpdateCheckinDto): Promise<Checkin> {
    await this.checkinsRepository.update(id, updateCheckinDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.checkinsRepository.delete(id);
  }
}

