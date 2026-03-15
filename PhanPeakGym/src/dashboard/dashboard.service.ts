import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThanOrEqual } from 'typeorm';
import { Client } from '../entities/client.entity';
import { Contract } from '../entities/contract.entity';
import { ContractPayment } from '../entities/contract-payment.entity';
import { PaymentRecordStatusType } from '../entities/contract.entity';
import { Checkin } from '../entities/checkin.entity';
import { TimeFilterType } from './dto/revenue-query.dto';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Client)
    private clientsRepository: Repository<Client>,
    @InjectRepository(Contract)
    private contractsRepository: Repository<Contract>,
    @InjectRepository(ContractPayment)
    private paymentsRepository: Repository<ContractPayment>,
    @InjectRepository(Checkin)
    private checkinsRepository: Repository<Checkin>,
  ) {}

  /**
   * Get dashboard overview data
   */
  async getOverview(checkinsLimit: number = 10, pendingPaymentsLimit: number = 10) {
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const previousMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    // Get statistics
    const statistics = await this.getStatistics(
      currentMonthStart,
      currentMonthEnd,
      previousMonthStart,
      previousMonthEnd,
    );

    // Get recent checkins
    const recentCheckins = await this.getRecentCheckins(checkinsLimit);

    // Get pending payments
    const pendingPayments = await this.getPendingPayments(pendingPaymentsLimit);

    return {
      statistics,
      recent_checkins: recentCheckins,
      pending_payments: pendingPayments,
    };
  }

  /**
   * Get statistics with change percentage
   */
  private async getStatistics(
    currentMonthStart: Date,
    currentMonthEnd: Date,
    previousMonthStart: Date,
    previousMonthEnd: Date,
  ) {
    // Total members
    const totalMembers = await this.clientsRepository.count();
    const previousMonthMembers = await this.clientsRepository.count({
      where: {
        created_at: LessThanOrEqual(previousMonthEnd),
      },
    });
    const membersChange = this.calculateChange(totalMembers, previousMonthMembers);

    // Total contracts
    const totalContracts = await this.contractsRepository.count();
    const previousMonthContracts = await this.contractsRepository.count({
      where: {
        created_at: LessThanOrEqual(previousMonthEnd),
      },
    });
    const contractsChange = this.calculateChange(totalContracts, previousMonthContracts);

    // Pending payments count
    const pendingPaymentsCount = await this.paymentsRepository.count({
      where: {
        status: PaymentRecordStatusType.PENDING,
      },
    });
    const previousMonthPendingPayments = await this.paymentsRepository.count({
      where: {
        status: PaymentRecordStatusType.PENDING,
        date: LessThanOrEqual(previousMonthEnd),
      },
    });
    const pendingPaymentsChange = this.calculateChange(
      pendingPaymentsCount,
      previousMonthPendingPayments,
    );

    // Monthly revenue (from completed payments in current month)
    const currentMonthPayments = await this.paymentsRepository.find({
      where: {
        status: PaymentRecordStatusType.COMPLETED,
        date: Between(currentMonthStart, currentMonthEnd),
      },
    });
    const monthlyRevenue = currentMonthPayments.reduce(
      (sum, payment) => sum + Number(payment.amount),
      0,
    );

    const previousMonthPayments = await this.paymentsRepository.find({
      where: {
        status: PaymentRecordStatusType.COMPLETED,
        date: Between(previousMonthStart, previousMonthEnd),
      },
    });
    const previousMonthRevenue = previousMonthPayments.reduce(
      (sum, payment) => sum + Number(payment.amount),
      0,
    );
    const revenueChange = this.calculateChange(monthlyRevenue, previousMonthRevenue);

    return {
      total_members: {
        value: totalMembers,
        change_percent: Math.abs(membersChange.percent),
        change_type: membersChange.type,
        previous_value: previousMonthMembers,
      },
      total_contracts: {
        value: totalContracts,
        change_percent: Math.abs(contractsChange.percent),
        change_type: contractsChange.type,
        previous_value: previousMonthContracts,
      },
      pending_payments_count: {
        value: pendingPaymentsCount,
        change_percent: Math.abs(pendingPaymentsChange.percent),
        change_type: pendingPaymentsChange.type,
        previous_value: previousMonthPendingPayments,
      },
      monthly_revenue: {
        value: monthlyRevenue,
        change_percent: Math.abs(revenueChange.percent),
        change_type: revenueChange.type,
        previous_value: previousMonthRevenue,
        formatted_value: this.formatCurrency(monthlyRevenue),
      },
    };
  }

  /**
   * Get recent checkins with client info and BMI
   */
  private async getRecentCheckins(limit: number) {
    const checkins = await this.checkinsRepository.find({
      relations: ['client'],
      order: {
        created_at: 'DESC',
      },
      take: limit,
    });

    return checkins
      .filter((checkin) => checkin.weight && checkin.client?.height)
      .map((checkin) => {
        const bmi = this.calculateBMI(checkin.weight, checkin.client.height);
        return {
          id: checkin.id,
          client_id: checkin.client_id,
          client_name: checkin.client.full_name,
          date: checkin.created_at,
          weight: Math.round(checkin.weight * 10) / 10,
          height: checkin.client.height,
          bmi: Math.round(bmi * 10) / 10,
          created_at: checkin.created_at,
        };
      });
  }

  /**
   * Get pending payments with contract and client info
   */
  private async getPendingPayments(limit: number) {
    const payments = await this.paymentsRepository.find({
      where: {
        status: PaymentRecordStatusType.PENDING,
      },
      relations: ['contract', 'contract.client'],
      order: {
        date: 'ASC', // Oldest first
      },
      take: limit,
    });

    const now = new Date();
    now.setHours(0, 0, 0, 0);

    return payments.map((payment) => {
      const paymentDate = new Date(payment.date);
      paymentDate.setHours(0, 0, 0, 0);
      const daysOverdue = paymentDate < now ? Math.floor((now.getTime() - paymentDate.getTime()) / (1000 * 60 * 60 * 24)) : 0;

      return {
        id: payment.id,
        contract_id: payment.contract_id,
        contract_number: `HD-${payment.contract_id.toString().padStart(6, '0')}`, // Format: HD-000001
        client_id: payment.contract.client_id,
        client_name: payment.contract.client.full_name,
        amount: Number(payment.amount),
        method: payment.method,
        status: payment.status,
        note: payment.note,
        date: payment.date,
        created_at: payment.date, // ContractPayment doesn't have created_at, use date
        days_overdue: daysOverdue,
      };
    });
  }

  /**
   * Calculate change percentage and type
   */
  private calculateChange(current: number, previous: number) {
    if (previous === 0) {
      return {
        percent: current > 0 ? 100 : 0,
        type: current > 0 ? 'increase' : 'neutral',
      };
    }

    const percent = Math.round(((current - previous) / previous) * 100);
    return {
      percent: Math.abs(percent),
      type: percent > 0 ? 'increase' : percent < 0 ? 'decrease' : 'neutral',
    };
  }

  /**
   * Calculate BMI
   */
  private calculateBMI(weight: number, height: number): number {
    if (!weight || !height) return 0;
    const heightInMeters = height / 100;
    return weight / (heightInMeters * heightInMeters);
  }

  /**
   * Format currency (VND)
   */
  private formatCurrency(amount: number): string {
    if (amount >= 1000000000) {
      return `${(amount / 1000000000).toFixed(1)}B`;
    }
    if (amount >= 1000000) {
      return `${(amount / 1000000).toFixed(0)}M`;
    }
    if (amount >= 1000) {
      return `${(amount / 1000).toFixed(0)}K`;
    }
    return amount.toString();
  }

  /**
   * Get revenue data
   */
  async getRevenue(
    timeFilter: TimeFilterType,
    startDate: string,
    endDate: string,
    topCustomersLimit: number = 10,
  ) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    if (start > end) {
      throw new BadRequestException('start_date must be before or equal to end_date');
    }

    // Calculate previous period dates
    const previousPeriod = this.calculatePreviousPeriod(timeFilter, start, end);

    // Get statistics
    const statistics = await this.getRevenueStatistics(
      timeFilter,
      start,
      end,
      previousPeriod.start,
      previousPeriod.end,
    );

    // Get revenue time series
    const revenueTimeseries = await this.getRevenueTimeseries(timeFilter, start, end);

    // Get top customers
    const topCustomers = await this.getTopCustomers(start, end, topCustomersLimit);

    return {
      statistics,
      revenue_timeseries: revenueTimeseries,
      top_customers: topCustomers,
    };
  }

  /**
   * Calculate previous period dates based on time filter
   */
  private calculatePreviousPeriod(
    timeFilter: TimeFilterType,
    start: Date,
    end: Date,
  ): { start: Date; end: Date } {
    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    let previousStart: Date;
    let previousEnd: Date;

    switch (timeFilter) {
      case TimeFilterType.DAY:
        previousEnd = new Date(start);
        previousEnd.setDate(previousEnd.getDate() - 1);
        previousStart = new Date(previousEnd);
        break;

      case TimeFilterType.WEEK:
        previousEnd = new Date(start);
        previousEnd.setDate(previousEnd.getDate() - 1);
        previousStart = new Date(previousEnd);
        previousStart.setDate(previousStart.getDate() - diffDays);
        break;

      case TimeFilterType.MONTH:
        previousEnd = new Date(start);
        previousEnd.setMonth(previousEnd.getMonth() - 1);
        previousStart = new Date(previousEnd);
        previousStart.setDate(1);
        previousEnd.setMonth(previousEnd.getMonth() + 1);
        previousEnd.setDate(0);
        previousEnd.setHours(23, 59, 59, 999);
        break;

      case TimeFilterType.YEAR:
        previousEnd = new Date(start);
        previousEnd.setFullYear(previousEnd.getFullYear() - 1);
        previousStart = new Date(previousEnd);
        previousStart.setMonth(0, 1);
        previousEnd.setMonth(11, 31);
        previousEnd.setHours(23, 59, 59, 999);
        break;

      default:
        previousStart = new Date(start);
        previousEnd = new Date(end);
    }

    return { start: previousStart, end: previousEnd };
  }

  /**
   * Get revenue statistics
   */
  private async getRevenueStatistics(
    timeFilter: TimeFilterType,
    currentStart: Date,
    currentEnd: Date,
    previousStart: Date,
    previousEnd: Date,
  ) {
    // Total revenue (from completed payments)
    const currentPayments = await this.paymentsRepository.find({
      where: {
        status: PaymentRecordStatusType.COMPLETED,
        date: Between(currentStart, currentEnd),
      },
    });
    const totalRevenue = currentPayments.reduce(
      (sum, payment) => sum + Number(payment.amount),
      0,
    );

    const previousPayments = await this.paymentsRepository.find({
      where: {
        status: PaymentRecordStatusType.COMPLETED,
        date: Between(previousStart, previousEnd),
      },
    });
    const previousRevenue = previousPayments.reduce(
      (sum, payment) => sum + Number(payment.amount),
      0,
    );
    const revenueChange = this.calculateChange(totalRevenue, previousRevenue);

    // Total contracts (created in period)
    const totalContracts = await this.contractsRepository.count({
      where: {
        created_at: Between(currentStart, currentEnd),
      },
    });
    const previousContracts = await this.contractsRepository.count({
      where: {
        created_at: Between(previousStart, previousEnd),
      },
    });
    const contractsChange = this.calculateChange(totalContracts, previousContracts);

    // Average revenue
    const periodCount = this.getPeriodCount(timeFilter, currentStart, currentEnd);
    const averageRevenue = periodCount > 0 ? totalRevenue / periodCount : 0;
    const previousAverageRevenue =
      periodCount > 0 ? previousRevenue / periodCount : 0;
    const averageChange = this.calculateChange(averageRevenue, previousAverageRevenue);

    // Growth rate
    const growthRate = previousRevenue > 0
      ? ((totalRevenue - previousRevenue) / previousRevenue) * 100
      : 0;
    const previousGrowthRate = 0; // Simplified - would need previous-previous period
    const growthRateChange = this.calculateChange(growthRate, previousGrowthRate);

    return {
      total_revenue: {
        value: totalRevenue,
        change_percent: Math.abs(revenueChange.percent),
        change_type: revenueChange.type,
        previous_period_value: previousRevenue,
      },
      total_contracts: {
        value: totalContracts,
        change_percent: Math.abs(contractsChange.percent),
        change_type: contractsChange.type,
        previous_period_value: previousContracts,
      },
      average_revenue: {
        value: Math.round(averageRevenue),
        change_percent: Math.abs(averageChange.percent),
        change_type: averageChange.type,
        previous_period_value: Math.round(previousAverageRevenue),
      },
      growth_rate: {
        value: Math.round(growthRate * 10) / 10,
        change_percent: Math.abs(growthRateChange.percent),
        change_type: growthRateChange.type,
        previous_period_value: previousGrowthRate,
      },
    };
  }

  /**
   * Get period count for average calculation
   */
  private getPeriodCount(timeFilter: TimeFilterType, start: Date, end: Date): number {
    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    switch (timeFilter) {
      case TimeFilterType.DAY:
        return diffDays;
      case TimeFilterType.WEEK:
        return Math.ceil(diffDays / 7);
      case TimeFilterType.MONTH:
        return (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1;
      case TimeFilterType.YEAR:
        return end.getFullYear() - start.getFullYear() + 1;
      default:
        return diffDays;
    }
  }

  /**
   * Get revenue time series
   */
  private async getRevenueTimeseries(
    timeFilter: TimeFilterType,
    start: Date,
    end: Date,
  ) {
    const payments = await this.paymentsRepository.find({
      where: {
        status: PaymentRecordStatusType.COMPLETED,
        date: Between(start, end),
      },
      relations: ['contract'],
    });

    const contracts = await this.contractsRepository.find({
      where: {
        created_at: Between(start, end),
      },
    });

    // Group by period
    const periodMap = new Map<string, { amount: number; contracts: number }>();

    // Process payments
    payments.forEach((payment) => {
      const period = this.getPeriodKey(timeFilter, new Date(payment.date));
      const existing = periodMap.get(period) || { amount: 0, contracts: 0 };
      existing.amount += Number(payment.amount);
      periodMap.set(period, existing);
    });

    // Process contracts
    contracts.forEach((contract) => {
      const period = this.getPeriodKey(timeFilter, new Date(contract.created_at));
      const existing = periodMap.get(period) || { amount: 0, contracts: 0 };
      existing.contracts += 1;
      periodMap.set(period, existing);
    });

    // Generate all periods in range
    const allPeriods = this.generateAllPeriods(timeFilter, start, end);
    allPeriods.forEach((period) => {
      if (!periodMap.has(period)) {
        periodMap.set(period, { amount: 0, contracts: 0 });
      }
    });

    // Convert to array and sort
    return Array.from(periodMap.entries())
      .map(([period, data]) => ({
        period,
        label: this.formatPeriodLabel(timeFilter, period),
        amount: data.amount,
        contracts: data.contracts,
      }))
      .sort((a, b) => a.period.localeCompare(b.period));
  }

  /**
   * Get period key for grouping
   */
  private getPeriodKey(timeFilter: TimeFilterType, date: Date): string {
    switch (timeFilter) {
      case TimeFilterType.DAY:
        return date.toISOString().split('T')[0]; // YYYY-MM-DD
      case TimeFilterType.WEEK:
        const week = this.getWeekNumber(date);
        return `${date.getFullYear()}-${week.toString().padStart(2, '0')}`;
      case TimeFilterType.MONTH:
        return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
      case TimeFilterType.YEAR:
        return date.getFullYear().toString();
      default:
        return date.toISOString().split('T')[0];
    }
  }

  /**
   * Get week number (ISO week)
   */
  private getWeekNumber(date: Date): number {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  }

  /**
   * Generate all periods in range
   */
  private generateAllPeriods(timeFilter: TimeFilterType, start: Date, end: Date): string[] {
    const periods: string[] = [];
    const current = new Date(start);

    while (current <= end) {
      periods.push(this.getPeriodKey(timeFilter, new Date(current)));

      switch (timeFilter) {
        case TimeFilterType.DAY:
          current.setDate(current.getDate() + 1);
          break;
        case TimeFilterType.WEEK:
          current.setDate(current.getDate() + 7);
          break;
        case TimeFilterType.MONTH:
          current.setMonth(current.getMonth() + 1);
          break;
        case TimeFilterType.YEAR:
          current.setFullYear(current.getFullYear() + 1);
          break;
      }
    }

    return [...new Set(periods)]; // Remove duplicates
  }

  /**
   * Format period label for display
   */
  private formatPeriodLabel(timeFilter: TimeFilterType, period: string): string {
    switch (timeFilter) {
      case TimeFilterType.DAY:
        const [yearDay, monthDay, day] = period.split('-');
        return `${day}/${monthDay}`;
      case TimeFilterType.WEEK:
        const [yearW, week] = period.split('-');
        return `Tuần ${parseInt(week)}`;
      case TimeFilterType.MONTH:
        const [yearM, monthM] = period.split('-');
        return `Tháng ${parseInt(monthM)}`;
      case TimeFilterType.YEAR:
        return `Năm ${period}`;
      default:
        return period;
    }
  }

  /**
   * Get top customers by revenue
   */
  private async getTopCustomers(start: Date, end: Date, limit: number) {
    const payments = await this.paymentsRepository.find({
      where: {
        status: PaymentRecordStatusType.COMPLETED,
        date: Between(start, end),
      },
      relations: ['contract', 'contract.client'],
    });

    // Group by client
    const clientMap = new Map<
      number,
      { name: string; revenue: number; contracts: Set<number> }
    >();

    payments.forEach((payment) => {
      const clientId = payment.contract.client_id;
      const clientName = payment.contract.client.full_name;
      const existing = clientMap.get(clientId) || {
        name: clientName,
        revenue: 0,
        contracts: new Set<number>(),
      };
      existing.revenue += Number(payment.amount);
      existing.contracts.add(payment.contract_id);
      clientMap.set(clientId, existing);
    });

    // Convert to array, sort, and limit
    return Array.from(clientMap.entries())
      .map(([clientId, data]) => ({
        client_id: clientId,
        client_name: data.name,
        total_revenue: data.revenue,
        contracts_count: data.contracts.size,
        average_contract_value: Math.round(data.revenue / data.contracts.size),
      }))
      .sort((a, b) => b.total_revenue - a.total_revenue)
      .slice(0, limit);
  }
}
