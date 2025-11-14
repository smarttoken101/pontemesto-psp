import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  Request,
  Query,
  Ip,
  Headers,
  ParseIntPipe,
  DefaultValuePipe,
  NotFoundException,
} from '@nestjs/common';
import { AdminService } from '../applications/admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { RejectMerchantDto } from './dto/reject-merchant.dto';
import { AdjustBalanceDto } from './dto/adjust-balance.dto';
import { PrismaService } from '../prisma/prisma.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('dashboard/stats')
  async getDashboardStats() {
    const [
      totalMerchants,
      activeMerchants,
      pendingMerchants,
      rejectedMerchants,
      totalTransactions,
      transactionVolume,
    ] = await Promise.all([
      this.prisma.merchantProfile.count(),
      this.prisma.merchantProfile.count({ where: { status: 'ACTIVE' } }),
      this.prisma.merchantProfile.count({ where: { status: 'PENDING' } }),
      this.prisma.merchantProfile.count({ where: { status: 'REJECTED' } }),
      this.prisma.transaction.count(),
      this.prisma.transaction.aggregate({
        where: { status: 'COMPLETED' },
        _sum: { amount: true },
      }),
    ]);

    return {
      success: true,
      data: {
        totalMerchants,
        activeMerchants,
        pendingApprovals: pendingMerchants,
        rejectedMerchants,
        totalTransactions,
        transactionVolume: transactionVolume._sum.amount?.toString() || '0',
      },
    };
  }

  @Get('applications')
  async getPendingApplications() {
    const applications = await this.adminService.getPendingMerchants();
    return {
      success: true,
      data: applications.map((app) => ({
        id: app.id,
        businessName: app.businessName,
        businessType: app.businessType,
        email: app.user.email,
        contactPhone: app.contactPhone,
        address: app.address,
        bankAccountNumber: app.bankAccountNumber,
        bankName: app.bankName,
        status: app.status,
        submittedAt: app.createdAt,
        user: {
          email: app.user.email,
        },
      })),
    };
  }

  @Post('applications/:id/approve')
  async approveApplication(
    @Param('id') merchantId: string,
    @Request() req: any,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string,
  ) {
    const merchant = await this.adminService.approveMerchant(
      merchantId,
      req.user.id,
      req.user.email,
      ipAddress,
      userAgent,
    );

    return {
      success: true,
      message: 'Merchant application approved successfully',
      data: {
        id: merchant.id,
        businessName: merchant.businessName,
        status: merchant.status,
      },
    };
  }

  @Post('applications/:id/reject')
  async rejectApplication(
    @Param('id') merchantId: string,
    @Body() dto: RejectMerchantDto,
    @Request() req: any,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string,
  ) {
    const merchant = await this.adminService.rejectMerchant(
      merchantId,
      req.user.id,
      req.user.email,
      dto.reason,
      ipAddress,
      userAgent,
    );

    return {
      success: true,
      message: 'Merchant application rejected',
      data: {
        id: merchant.id,
        businessName: merchant.businessName,
        status: merchant.status,
      },
    };
  }

  @Get('merchants')
  async getMerchants(
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number = 10,
  ) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { businessName: { contains: search, mode: 'insensitive' } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [merchants, total] = await Promise.all([
      this.prisma.merchantProfile.findMany({
        where,
        include: { user: true },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.merchantProfile.count({ where }),
    ]);

    return {
      success: true,
      data: {
        merchants: merchants.map((m) => ({
          id: m.id,
          businessName: m.businessName,
          businessType: m.businessType,
          balance: m.balance.toString(),
          status: m.status,
          createdAt: m.createdAt,
          user: {
            email: m.user.email,
          },
        })),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  @Get('merchants/:id')
  async getMerchantDetails(@Param('id') merchantId: string) {
    const merchant = await this.prisma.merchantProfile.findUnique({
      where: { id: merchantId },
      include: { user: true },
    });

    if (!merchant) {
      throw new NotFoundException('Merchant not found');
    }

    return {
      success: true,
      data: {
        id: merchant.id,
        businessName: merchant.businessName,
        businessType: merchant.businessType,
        contactPhone: merchant.contactPhone,
        address: merchant.address,
        bankAccountNumber: merchant.bankAccountNumber,
        bankName: merchant.bankName,
        balance: merchant.balance.toString(),
        status: merchant.status,
        createdAt: merchant.createdAt,
        user: {
          email: merchant.user.email,
        },
      },
    };
  }

  @Post('merchants/:id/balance')
  async adjustBalance(
    @Param('id') merchantId: string,
    @Body() dto: AdjustBalanceDto,
    @Request() req: any,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string,
  ) {
    const result = await this.adminService.adjustMerchantBalance(
      merchantId,
      req.user.id,
      req.user.email,
      dto.amount,
      dto.type,
      dto.reason,
      ipAddress,
      userAgent,
    );

    return {
      success: true,
      message: `Balance ${dto.type === 'ADD' ? 'added' : 'removed'} successfully`,
      data: {
        merchantId: result.merchant.id,
        newBalance: result.merchant.balance.toString(),
        adjustment: {
          id: result.adjustment.id,
          type: result.adjustment.type,
          amount: result.adjustment.amount.toString(),
          reason: result.adjustment.reason,
        },
      },
    };
  }

  @Get('transactions')
  async getTransactions(
    @Query('status') status?: string,
    @Query('paymentMethod') paymentMethod?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number = 50,
  ) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (paymentMethod) {
      where.paymentMethod = paymentMethod;
    }

    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        include: {
          merchant: {
            include: {
              user: true,
            },
          },
        },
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
          merchantId: t.merchantId,
          type: t.type,
          paymentMethod: t.paymentMethod,
          amount: t.amount.toString(),
          status: t.status,
          createdAt: t.createdAt,
          merchant: {
            businessName: t.merchant.businessName,
          },
        })),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

