import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailQueueService } from '../email/email-queue.service';
import { AuditService } from '../audit/audit.service';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    private prisma: PrismaService,
    private emailQueue: EmailQueueService,
    private auditService: AuditService,
  ) {}

  async approveMerchant(merchantId: string, adminId: string, adminEmail: string, ipAddress?: string, userAgent?: string) {
    const merchant = await this.prisma.merchantProfile.findUnique({
      where: { id: merchantId },
      include: { user: true },
    });

    if (!merchant) {
      throw new NotFoundException('Merchant not found');
    }

    if (merchant.status !== 'PENDING') {
      throw new BadRequestException('Merchant is not in pending status');
    }

    // Update merchant status
    const updatedMerchant = await this.prisma.merchantProfile.update({
      where: { id: merchantId },
      data: {
        status: 'ACTIVE',
        approvedAt: new Date(),
        approvedBy: adminId,
      },
      include: { user: true },
    });

    // Queue approval email
    await this.emailQueue.queueAccountApproval({
      businessName: updatedMerchant.businessName,
      email: updatedMerchant.user.email,
      approvedAt: updatedMerchant.approvedAt!,
    });

    // Log audit trail
    await this.auditService.logMerchantApproval(
      adminId,
      adminEmail,
      merchantId,
      updatedMerchant.user.email,
      ipAddress,
      userAgent,
    );

    this.logger.log(`Merchant approved: ${merchantId} by admin ${adminId}`);

    return updatedMerchant;
  }

  async rejectMerchant(merchantId: string, adminId: string, adminEmail: string, reason: string, ipAddress?: string, userAgent?: string) {
    const merchant = await this.prisma.merchantProfile.findUnique({
      where: { id: merchantId },
      include: { user: true },
    });

    if (!merchant) {
      throw new NotFoundException('Merchant not found');
    }

    if (merchant.status !== 'PENDING') {
      throw new BadRequestException('Merchant is not in pending status');
    }

    // Update merchant status
    const updatedMerchant = await this.prisma.merchantProfile.update({
      where: { id: merchantId },
      data: {
        status: 'REJECTED',
        rejectionReason: reason,
        approvedBy: adminId,
      },
      include: { user: true },
    });

    // Queue rejection email
    await this.emailQueue.queueAccountRejection({
      businessName: updatedMerchant.businessName,
      email: updatedMerchant.user.email,
      reason,
    });

    // Log audit trail
    await this.auditService.logMerchantRejection(
      adminId,
      adminEmail,
      merchantId,
      updatedMerchant.user.email,
      reason,
      ipAddress,
      userAgent,
    );

    this.logger.log(`Merchant rejected: ${merchantId} by admin ${adminId}`);

    return updatedMerchant;
  }

  async adjustMerchantBalance(
    merchantId: string,
    adminId: string,
    adminEmail: string,
    amount: number,
    type: 'ADD' | 'REMOVE',
    reason: string,
    ipAddress?: string,
    userAgent?: string,
  ) {
    const merchant = await this.prisma.merchantProfile.findUnique({
      where: { id: merchantId },
      include: { user: true },
    });

    if (!merchant) {
      throw new NotFoundException('Merchant not found');
    }

    const currentBalance = Number(merchant.balance);
    const adjustmentAmount = type === 'ADD' ? amount : -amount;
    const newBalance = currentBalance + adjustmentAmount;

    // Check for insufficient balance on removal
    if (type === 'REMOVE' && newBalance < 0) {
      throw new BadRequestException('Insufficient balance');
    }

    // Perform balance adjustment in a transaction
    const result = await this.prisma.$transaction(async (tx) => {
      // Update merchant balance
      const updatedMerchant = await tx.merchantProfile.update({
        where: { id: merchantId },
        data: {
          balance: new Decimal(newBalance),
        },
        include: { user: true },
      });

      // Create balance adjustment record
      const adjustment = await tx.balanceAdjustment.create({
        data: {
          merchantId,
          adminId,
          amount: new Decimal(amount),
          type,
          reason,
        },
      });

      return { merchant: updatedMerchant, adjustment };
    });

    // Queue balance adjustment email (within 60 seconds requirement)
    await this.emailQueue.queueBalanceAdjustment({
      businessName: result.merchant.businessName,
      email: result.merchant.user.email,
      type,
      amount,
      newBalance,
      reason,
      adjustedAt: result.adjustment.createdAt,
    });

    // Log audit trail
    await this.auditService.logBalanceAdjustment(
      adminId,
      adminEmail,
      merchantId,
      result.merchant.user.email,
      type,
      amount,
      reason,
      currentBalance,
      newBalance,
      ipAddress,
      userAgent,
    );

    this.logger.log(
      `Balance adjusted for merchant ${merchantId}: ${type} ${amount} by admin ${adminId}`,
    );

    return result;
  }

  async getPendingMerchants() {
    return this.prisma.merchantProfile.findMany({
      where: { status: 'PENDING' },
      include: { user: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
