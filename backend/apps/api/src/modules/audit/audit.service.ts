import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditAction, Prisma } from '@prisma/client';

export interface CreateAuditLogDto {
  userId?: string;
  userEmail?: string;
  action: AuditAction;
  entityType?: string;
  entityId?: string;
  details?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async createLog(data: CreateAuditLogDto) {
    return this.prisma.auditLog.create({
      data: {
        userId: data.userId,
        userEmail: data.userEmail,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId,
        details: data.details ? (data.details as Prisma.InputJsonValue) : undefined,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
      },
    });
  }

  async logMerchantApproval(
    adminId: string,
    adminEmail: string,
    merchantId: string,
    merchantEmail: string,
    ipAddress?: string,
    userAgent?: string,
  ) {
    return this.createLog({
      userId: adminId,
      userEmail: adminEmail,
      action: AuditAction.MERCHANT_APPROVED,
      entityType: 'MerchantProfile',
      entityId: merchantId,
      details: {
        merchantEmail,
        approvedAt: new Date().toISOString(),
      },
      ipAddress,
      userAgent,
    });
  }

  async logMerchantRejection(
    adminId: string,
    adminEmail: string,
    merchantId: string,
    merchantEmail: string,
    reason: string,
    ipAddress?: string,
    userAgent?: string,
  ) {
    return this.createLog({
      userId: adminId,
      userEmail: adminEmail,
      action: AuditAction.MERCHANT_REJECTED,
      entityType: 'MerchantProfile',
      entityId: merchantId,
      details: {
        merchantEmail,
        reason,
        rejectedAt: new Date().toISOString(),
      },
      ipAddress,
      userAgent,
    });
  }

  async logBalanceAdjustment(
    adminId: string,
    adminEmail: string,
    merchantId: string,
    merchantEmail: string,
    type: 'ADD' | 'REMOVE',
    amount: number,
    reason: string,
    previousBalance: number,
    newBalance: number,
    ipAddress?: string,
    userAgent?: string,
  ) {
    return this.createLog({
      userId: adminId,
      userEmail: adminEmail,
      action: type === 'ADD' ? AuditAction.BALANCE_ADDED : AuditAction.BALANCE_REMOVED,
      entityType: 'MerchantProfile',
      entityId: merchantId,
      details: {
        merchantEmail,
        amount,
        reason,
        previousBalance,
        newBalance,
        adjustedAt: new Date().toISOString(),
      },
      ipAddress,
      userAgent,
    });
  }

  async logFailedLogin(
    email: string,
    ipAddress?: string,
    userAgent?: string,
    reason?: string,
  ) {
    return this.createLog({
      userEmail: email,
      action: AuditAction.LOGIN_FAILED,
      details: {
        reason: reason || 'Invalid credentials',
        attemptedAt: new Date().toISOString(),
      },
      ipAddress,
      userAgent,
    });
  }

  async logBalanceChange(
    userId: string,
    userEmail: string,
    merchantId: string,
    previousBalance: number,
    newBalance: number,
    reason: string,
    transactionId?: string,
    ipAddress?: string,
    userAgent?: string,
  ) {
    return this.createLog({
      userId,
      userEmail,
      action: AuditAction.BALANCE_CHANGED,
      entityType: 'MerchantProfile',
      entityId: merchantId,
      details: {
        previousBalance,
        newBalance,
        difference: newBalance - previousBalance,
        reason,
        transactionId,
        changedAt: new Date().toISOString(),
      },
      ipAddress,
      userAgent,
    });
  }

  async getAuditLogs(params: {
    skip?: number;
    take?: number;
    userId?: string;
    action?: AuditAction;
    entityType?: string;
    entityId?: string;
    startDate?: Date;
    endDate?: Date;
  }) {
    const { skip = 0, take = 50, userId, action, entityType, entityId, startDate, endDate } = params;

    const where: Prisma.AuditLogWhereInput = {};

    if (userId) {
      where.userId = userId;
    }

    if (action) {
      where.action = action;
    }

    if (entityType) {
      where.entityType = entityType;
    }

    if (entityId) {
      where.entityId = entityId;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = startDate;
      }
      if (endDate) {
        where.createdAt.lte = endDate;
      }
    }

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      logs,
      total,
      page: Math.floor(skip / take) + 1,
      pageSize: take,
      totalPages: Math.ceil(total / take),
    };
  }

  async getAuditLogById(id: string) {
    return this.prisma.auditLog.findUnique({
      where: { id },
    });
  }
}
