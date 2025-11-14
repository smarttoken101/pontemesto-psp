import {
  Controller,
  Get,
  UseGuards,
  Request,
  Query,
  ParseIntPipe,
  DefaultValuePipe,
  NotFoundException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Controller('merchants')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.MERCHANT)
export class MerchantsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('me')
  async getMerchantProfile(@Request() req: any) {
    const merchant = await this.prisma.merchantProfile.findUnique({
      where: { userId: req.user.id },
      include: { user: true },
    });

    if (!merchant) {
      throw new NotFoundException('Merchant profile not found');
    }

    return {
      success: true,
      data: {
        id: merchant.id,
        businessName: merchant.businessName,
        businessType: merchant.businessType,
        contactPhone: merchant.contactPhone,
        address: merchant.address,
        balance: merchant.balance.toString(),
        status: merchant.status,
        createdAt: merchant.createdAt,
      },
    };
  }

  @Get('me/dashboard')
  async getDashboard(@Request() req: any) {
    const merchant = await this.prisma.merchantProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!merchant) {
      throw new NotFoundException('Merchant profile not found');
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      todayTransactions,
      todayVolume,
      pendingPayments,
      pendingAmount,
    ] = await Promise.all([
      this.prisma.transaction.count({
        where: {
          merchantId: merchant.id,
          createdAt: { gte: today },
        },
      }),
      this.prisma.transaction.aggregate({
        where: {
          merchantId: merchant.id,
          createdAt: { gte: today },
          status: 'COMPLETED',
        },
        _sum: { amount: true },
      }),
      this.prisma.transaction.count({
        where: {
          merchantId: merchant.id,
          status: 'PENDING',
        },
      }),
      this.prisma.transaction.aggregate({
        where: {
          merchantId: merchant.id,
          status: 'PENDING',
        },
        _sum: { amount: true },
      }),
    ]);

    return {
      success: true,
      data: {
        balance: merchant.balance.toString(),
        businessName: merchant.businessName,
        status: merchant.status,
        todayTransactions,
        todayVolume: todayVolume._sum.amount?.toString() || '0',
        pendingPayments,
        pendingAmount: pendingAmount._sum.amount?.toString() || '0',
      },
    };
  }

  @Get('me/transactions')
  async getTransactions(
    @Request() req: any,
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('paymentMethod') paymentMethod?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number = 20,
  ) {
    const merchant = await this.prisma.merchantProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!merchant) {
      throw new NotFoundException('Merchant profile not found');
    }

    const skip = (page - 1) * limit;
    const where: any = {
      merchantId: merchant.id,
    };

    if (status) {
      where.status = status;
    }

    if (type) {
      where.type = type;
    }

    if (paymentMethod) {
      where.paymentMethod = paymentMethod;
    }

    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return {
      success: true,
      data: {
        transactions: transactions.map((t) => ({
          id: t.id,
          type: t.type,
          paymentMethod: t.paymentMethod,
          amount: t.amount.toString(),
          status: t.status,
          createdAt: t.createdAt,
          description: t.metadata ? JSON.parse(t.metadata as string).description : null,
        })),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  @Get('me/balance')
  async getBalance(@Request() req: any) {
    const merchant = await this.prisma.merchantProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!merchant) {
      throw new NotFoundException('Merchant profile not found');
    }

    return {
      success: true,
      data: {
        balance: merchant.balance.toString(),
        currency: 'USD',
      },
    };
  }
}

