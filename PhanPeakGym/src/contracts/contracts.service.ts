import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contract, PaymentRecordStatusType } from '../entities/contract.entity';
import { ContractPayment } from '../entities/contract-payment.entity';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';
import { CreatePaymentDto } from './dto/create-payment.dto';

@Injectable()
export class ContractsService {
  constructor(
    @InjectRepository(Contract)
    private contractsRepository: Repository<Contract>,
    @InjectRepository(ContractPayment)
    private paymentsRepository: Repository<ContractPayment>,
  ) {}

  create(createContractDto: CreateContractDto): Promise<Contract> {
    const contract = this.contractsRepository.create(createContractDto);
    return this.contractsRepository.save(contract);
  }

  findAll(): Promise<Contract[]> {
    return this.contractsRepository.find({
      relations: ['client', 'package', 'created_by_user', 'payments'],
    });
  }

  findOne(id: number): Promise<Contract> {
    return this.contractsRepository.findOne({
      where: { id },
      relations: ['client', 'package', 'created_by_user', 'payments'],
    });
  }

  findByClientId(clientId: number): Promise<Contract[]> {
    return this.contractsRepository.find({
      where: { client_id: clientId },
      relations: ['client', 'package', 'created_by_user', 'payments'],
      order: { created_at: 'DESC' },
    });
  }

  findByCreatedBy(userId: number): Promise<Contract[]> {
    return this.contractsRepository.find({
      where: { created_by: userId },
      relations: ['client', 'package', 'created_by_user', 'payments'],
      order: { created_at: 'DESC' },
    });
  }

  async update(id: number, updateContractDto: UpdateContractDto): Promise<Contract> {
    await this.contractsRepository.update(id, updateContractDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.contractsRepository.delete(id);
  }

  async addPayment(createPaymentDto: CreatePaymentDto): Promise<ContractPayment> {
    const payment = this.paymentsRepository.create(createPaymentDto);
    return this.paymentsRepository.save(payment);
  }

  getPayments(contractId: number): Promise<ContractPayment[]> {
    return this.paymentsRepository.find({
      where: { contract_id: contractId },
    });
  }

  async updatePayment(
    paymentId: number,
    updateData: { status?: PaymentRecordStatusType; image?: string },
  ): Promise<ContractPayment> {
    await this.paymentsRepository.update(paymentId, updateData);
    return this.paymentsRepository.findOne({ where: { id: paymentId } });
  }
}

