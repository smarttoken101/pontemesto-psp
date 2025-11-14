import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailQueueService } from '../email/email-queue.service';
import { AuditService } from '../audit/audit.service';
import { Decimal } from '@prisma/client/runtime/library';
import { PaymentMethod, TransactionStatus, TransactionType } from '@prisma/client';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    private prisma: PrismaService,
    private emailQueue: EmailQueueService,
    private auditService: AuditService,
  ) {}

  async completeIncomingPayment(
    transactionId: string,
    externalTransactionId?: string,
  ) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id: transactionId },
      include: {
        merchant: {
          include: { user: true },
        },
      },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    // Calculate net amount (amount minus fees)
    const netAmount = Number(transaction.amount) - Number(transaction.fee);
    const currentBalance = Number(transaction.merchant.balance);
    const newBalance = currentBalance + netAmount;

    // Update transaction and merchant balance in a transaction
    const result = await this.prisma.$transaction(async (tx) => {
      // Update transaction status
      const updatedTransaction = await tx.transaction.update({
        where: { id: transactionId },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
          externalTransactionId: externalTransactionId || transaction.externalTransactionId,
        },
        include: {
          merchant: {
            include: { user: true },
          },
        },
      });

      // Update merchant balance (only for incoming payments)
      if (transaction.type === 'INCOMING') {
        await tx.merchantProfile.update({
          where: { id: transaction.merchantId },
          data: {
            balance: new Decimal(newBalance),
          },
        });
      }

      return updatedTransaction;
    });

    // Queue payment confirmation email (within 60 seconds requirement)
    if (transaction.type === 'INCOMING') {
      await this.emailQueue.queuePaymentConfirmation({
        businessName: result.merchant.businessName,
        email: result.merchant.user.email,
        transactionId: result.id,
        amount: netAmount,
        currency: result.currency,
        paymentMethod: this.getPaymentMethodName(result.paymentMethod),
        completedAt: result.completedAt!,
      });

      // Log balance change in audit trail
      await this.auditService.logBalanceChange(
        result.merchant.userId,
        result.merchant.user.email,
        result.merchantId,
        currentBalance,
        newBalance,
        `Payment received via ${this.getPaymentMethodName(result.paymentMethod)}`,
        transactionId,
      );
    }

    this.logger.log(`Payment completed: ${transactionId}`);

    return result;
  }

  async createIncomingPayment(
    merchantId: string,
    amount: number,
    paymentMethod: PaymentMethod,
    currency: string = 'USD',
    customerEmail?: string,
    metadata?: any,
  ) {
    // Calculate fee (example: 2.9% + $0.30 for card payments)
    const fee = this.calculateFee(amount, paymentMethod);

    const transaction = await this.prisma.transaction.create({
      data: {
        merchantId,
        type: 'INCOMING',
        paymentMethod,
        amount: new Decimal(amount),
        fee: new Decimal(fee),
        currency,
        status: 'PENDING',
        customerEmail,
        metadata,
      },
      include: {
        merchant: {
          include: { user: true },
        },
      },
    });

    this.logger.log(`Incoming payment created: ${transaction.id}`);

    return transaction;
  }

  private calculateFee(amount: number, paymentMethod: PaymentMethod): number {
    // Example fee structure
    switch (paymentMethod) {
      case 'STRIPE':
        return amount * 0.029 + 0.3; // 2.9% + $0.30
      case 'ALIPAY':
      case 'UNIONPAY':
        return amount * 0.035; // 3.5%
      case 'CRYPTO':
        return amount * 0.01; // 1%
      default:
        return 0;
    }
  }

  private getPaymentMethodName(method: PaymentMethod): string {
    const names: Record<PaymentMethod, string> = {
      STRIPE: 'Stripe',
      ALIPAY: 'Alipay',
      UNIONPAY: 'UnionPay',
      CRYPTO: 'Cryptocurrency',
    };
    return names[method] || method;
  }
}
