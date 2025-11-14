import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { ReceivePaymentDto } from './dto/receive-payment.dto';
import { SendPaymentDto } from './dto/send-payment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';

@Controller('payments')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.MERCHANT)
export class PaymentsController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly prisma: PrismaService,
  ) {}

  @Post('receive')
  @HttpCode(HttpStatus.CREATED)
  async receivePayment(@Body() dto: ReceivePaymentDto, @Request() req: any) {
    const merchant = await this.prisma.merchantProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!merchant) {
      throw new NotFoundException('Merchant profile not found');
    }

    if (merchant.status !== 'ACTIVE') {
      throw new BadRequestException('Merchant account is not active');
    }

    // TODO: Implement actual payment link generation based on payment method
    // For now, create a pending transaction
    const transaction = await this.prisma.transaction.create({
      data: {
        merchantId: merchant.id,
        type: 'INCOMING',
        paymentMethod: dto.paymentMethod,
        amount: dto.amount,
        status: 'PENDING',
        metadata: JSON.stringify({
          description: dto.description || 'Payment request',
          customerEmail: dto.customerEmail,
        }),
      },
    });

    return {
      success: true,
      message: 'Payment link generated successfully',
      data: {
        transactionId: transaction.id,
        paymentLink: `https://pontemesto.com/pay/${transaction.id}`,
        amount: transaction.amount.toString(),
        paymentMethod: transaction.paymentMethod,
        status: transaction.status,
      },
    };
  }

  @Post('send')
  @HttpCode(HttpStatus.CREATED)
  async sendPayment(@Body() dto: SendPaymentDto, @Request() req: any) {
    const merchant = await this.prisma.merchantProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!merchant) {
      throw new NotFoundException('Merchant profile not found');
    }

    if (merchant.status !== 'ACTIVE') {
      throw new BadRequestException('Merchant account is not active');
    }

    const currentBalance = Number(merchant.balance);
    if (currentBalance < dto.amount) {
      throw new BadRequestException('Insufficient balance');
    }

    // TODO: Implement actual payment processing based on payment method
    // For now, create a pending outgoing transaction
    const transaction = await this.prisma.transaction.create({
      data: {
        merchantId: merchant.id,
        type: 'OUTGOING',
        paymentMethod: dto.paymentMethod,
        amount: dto.amount,
        status: 'PENDING',
        metadata: JSON.stringify({
          description: dto.description || 'Payment sent',
          recipientEmail: dto.recipientEmail,
        }),
      },
    });

    return {
      success: true,
      message: 'Payment initiated successfully',
      data: {
        transactionId: transaction.id,
        amount: transaction.amount.toString(),
        recipientEmail: dto.recipientEmail,
        status: transaction.status,
      },
    };
  }
}

