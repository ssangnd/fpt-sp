import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Client } from '../entities/client.entity';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { SearchClientsDto, ClientSortBy, SortOrder } from './dto/search-clients.dto';
import { AppException } from '../common/utils/response.util';
import { User } from '../entities/user.entity';

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Client)
    private clientsRepository: Repository<Client>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createClientDto: CreateClientDto): Promise<Client> {
    // Validate email uniqueness if provided
    if (createClientDto.email) {
      const existingClient = await this.clientsRepository.findOne({
        where: { email: createClientDto.email },
      });
      if (existingClient) {
        throw AppException.conflict('messages.EMAIL_ALREADY_EXISTS');
      }
    }

    // Validate phone uniqueness if provided
    if (createClientDto.phone) {
      const existingClient = await this.clientsRepository.findOne({
        where: { phone: createClientDto.phone },
      });
      if (existingClient) {
        throw AppException.conflict('messages.PHONE_ALREADY_EXISTS');
      }
    }

    // Validate assigned_pt_id exists if provided
    if (createClientDto.assigned_pt_id) {
      const pt = await this.usersRepository.findOne({
        where: { id: createClientDto.assigned_pt_id },
      });
      if (!pt) {
        throw AppException.notFound('messages.PERSONAL_TRAINER_NOT_FOUND');
      }
    }

    const client = this.clientsRepository.create(createClientDto);
    return this.clientsRepository.save(client);
  }

  findAll(): Promise<Client[]> {
    return this.clientsRepository.find({
      relations: ['assigned_pt'],
      order: { created_at: 'DESC' },
    });
  }

  async search(searchDto: SearchClientsDto): Promise<{
    data: Client[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const {
      name,
      email,
      phone,
      gender,
      assigned_pt_id,
      page = 1,
      limit = 10,
      sortBy = ClientSortBy.CREATED_AT,
      sortOrder = SortOrder.DESC,
    } = searchDto;

    const queryBuilder = this.clientsRepository
      .createQueryBuilder('client')
      .leftJoinAndSelect('client.assigned_pt', 'assigned_pt');

    // Apply filters with Vietnamese unaccent support
    if (name) {
      // Use unaccent function to support Vietnamese search without diacritics
      // Example: "Nguyen" will match "Nguyễn", "nguyen" will match "Nguyễn"
      queryBuilder.andWhere(
        'unaccent_vietnamese(LOWER(client.full_name)) LIKE unaccent_vietnamese(LOWER(:name))',
        {
          name: `%${name}%`,
        },
      );
    }

    if (email) {
      queryBuilder.andWhere(
        'unaccent_vietnamese(LOWER(client.email)) LIKE unaccent_vietnamese(LOWER(:email))',
        {
          email: `%${email}%`,
        },
      );
    }

    if (phone) {
      // Phone numbers don't need unaccent, just use ILIKE
      queryBuilder.andWhere('client.phone ILIKE :phone', {
        phone: `%${phone}%`,
      });
    }

    if (gender) {
      queryBuilder.andWhere('client.gender = :gender', { gender });
    }

    if (assigned_pt_id) {
      queryBuilder.andWhere('client.assigned_pt_id = :assigned_pt_id', {
        assigned_pt_id,
      });
    }

    // Apply sorting
    const sortField = `client.${sortBy}`;
    queryBuilder.orderBy(sortField, sortOrder);

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Get total count and data
    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: number): Promise<Client> {
    const client = await this.clientsRepository.findOne({
      where: { id },
      relations: ['assigned_pt'],
    });

    if (!client) {
      throw AppException.notFound('messages.CLIENT_NOT_FOUND');
    }

    return client;
  }

  async update(id: number, updateClientDto: UpdateClientDto): Promise<Client> {
    // Check if client exists
    const existingClient = await this.clientsRepository.findOne({
      where: { id },
    });

    if (!existingClient) {
      throw AppException.notFound('messages.CLIENT_NOT_FOUND');
    }

    // Validate email uniqueness if being updated
    if (updateClientDto.email && updateClientDto.email !== existingClient.email) {
      const clientWithEmail = await this.clientsRepository.findOne({
        where: { email: updateClientDto.email },
      });
      if (clientWithEmail && clientWithEmail.id !== id) {
        throw AppException.conflict('messages.EMAIL_ALREADY_EXISTS');
      }
    }

    // Validate phone uniqueness if being updated
    if (updateClientDto.phone && updateClientDto.phone !== existingClient.phone) {
      const clientWithPhone = await this.clientsRepository.findOne({
        where: { phone: updateClientDto.phone },
      });
      if (clientWithPhone && clientWithPhone.id !== id) {
        throw AppException.conflict('messages.PHONE_ALREADY_EXISTS');
      }
    }

    // Validate assigned_pt_id exists if provided
    if (updateClientDto.assigned_pt_id) {
      const pt = await this.usersRepository.findOne({
        where: { id: updateClientDto.assigned_pt_id },
      });
      if (!pt) {
        throw AppException.notFound('messages.PERSONAL_TRAINER_NOT_FOUND');
      }
    }

    await this.clientsRepository.update(id, updateClientDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const client = await this.clientsRepository.findOne({
      where: { id },
    });

    if (!client) {
      throw AppException.notFound('messages.CLIENT_NOT_FOUND');
    }

    await this.clientsRepository.delete(id);
  }
}

