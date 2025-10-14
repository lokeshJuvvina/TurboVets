import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './entities/audit-log.entity';

export interface AuditLogData {
  action: string;
  entityType: string;
  entityId: string;
  userId: string;
  organizationId: string;
  metadata?: Record<string, any>;
  ipAddress: string;
  userAgent: string;
}

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
  ) {}

  async log(data: AuditLogData): Promise<void> {
    const log = this.auditLogRepository.create({
      ...data,
      metadata: data.metadata || {},
    });
    
    await this.auditLogRepository.save(log);
    
    // Also log to console
    console.log('[AUDIT]', {
      timestamp: new Date().toISOString(),
      ...data,
    });
  }

  async findAll(organizationIds: string[]): Promise<AuditLog[]> {
    return this.auditLogRepository
      .createQueryBuilder('audit_log')
      .where('audit_log.organizationId IN (:...organizationIds)', {
        organizationIds,
      })
      .leftJoinAndSelect('audit_log.user', 'user')
      .orderBy('audit_log.timestamp', 'DESC')
      .limit(1000)
      .getMany();
  }
}

