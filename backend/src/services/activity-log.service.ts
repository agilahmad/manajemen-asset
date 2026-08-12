import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActivityLog } from '../entities/user-activity-log.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class ActivityLogService {
  private readonly logger = new Logger(ActivityLogService.name);

  constructor(
    @InjectRepository(ActivityLog)
    private readonly logRepository: Repository<ActivityLog>,
  ) {}

  async getAll(): Promise<ActivityLog[]> {
    return this.logRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async log(data: Partial<ActivityLog> & { user?: any }): Promise<ActivityLog | null> {
    try {
      const userId = data.user?.id || data.user?.userId || data.user?.sub;

      if (!userId) {
        this.logger.warn(`⚠️ Cannot log activity: no user ID found`);
        return null;
      }

      const logData: Partial<ActivityLog> = {
        userId,
        action: data.action,
        resource: data.resource,
        resourceId: data.resourceId ?? null,
        description: data.description ?? null,
        ipAddress: data.ipAddress ?? null,
        userAgent: data.userAgent ?? null,
      };

      const saved = await this.logRepository.save(logData);

      this.logger.log(
        `✅ Activity logged: ${data.action} on ${data.resource} by user ${userId}`,
      );

      return saved;
    } catch (error) {
      this.logger.error(
        `❌ Failed to save activity log: ${error.message}`,
        error.stack,
      );
      return null;
    }
  }

  async findByUser(userId: string): Promise<ActivityLog[]> {
    return this.logRepository.find({
      where: { userId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByResource(resource: string): Promise<ActivityLog[]> {
    return this.logRepository.find({
      where: { resource },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByAction(action: string): Promise<ActivityLog[]> {
    return this.logRepository.find({
      where: { action },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByDateRange(
    startDate: Date,
    endDate: Date,
  ): Promise<ActivityLog[]> {
    return this.logRepository
      .createQueryBuilder('log')
      .leftJoinAndSelect('log.user', 'user')
      .where('log.createdAt >= :startDate', { startDate })
      .andWhere('log.createdAt <= :endDate', { endDate })
      .orderBy('log.createdAt', 'DESC')
      .getMany();
  }
}
