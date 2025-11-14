import { Injectable, ConflictException, UnauthorizedException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailQueueService } from '../email/email-queue.service';
import { AuditService } from '../audit/audit.service';
import * as bcrypt from 'bcrypt';

export interface RegisterMerchantDto {
  email: string;
  password: string;
  businessName: string;
  businessType: string;
  contactPhone: string;
  address: string;
  bankAccountNumber: string;
  bankName: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly loginAttempts = new Map<string, { count: number; lockedUntil?: Date }>();

  constructor(
    private prisma: PrismaService,
    private emailQueue: EmailQueueService,
    private auditService: AuditService,
  ) {}

  async registerMerchant(dto: RegisterMerchantDto) {
    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(dto.password, 12);

    // Create user and merchant profile in a transaction
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        role: 'MERCHANT',
        merchantProfile: {
          create: {
            businessName: dto.businessName,
            businessType: dto.businessType,
            contactPhone: dto.contactPhone,
            address: dto.address,
            bankAccountNumber: dto.bankAccountNumber,
            bankName: dto.bankName,
            status: 'PENDING',
          },
        },
      },
      include: {
        merchantProfile: true,
      },
    });

    // Queue registration confirmation email (within 60 seconds requirement)
    await this.emailQueue.queueRegistrationConfirmation({
      businessName: dto.businessName,
      email: dto.email,
    });

    this.logger.log(`Merchant registered: ${user.id} - ${dto.email}`);

    return {
      id: user.id,
      email: user.email,
      merchantProfile: user.merchantProfile,
    };
  }

  async validateLogin(dto: LoginDto, ipAddress?: string, userAgent?: string) {
    const { email, password } = dto;

    // Check if account is locked
    const attemptData = this.loginAttempts.get(email);
    if (attemptData?.lockedUntil && attemptData.lockedUntil > new Date()) {
      const remainingTime = Math.ceil((attemptData.lockedUntil.getTime() - Date.now()) / 1000 / 60);
      await this.auditService.logFailedLogin(
        email,
        ipAddress,
        userAgent,
        `Account locked. ${remainingTime} minutes remaining`,
      );
      throw new UnauthorizedException(
        `Account is locked due to multiple failed login attempts. Please try again in ${remainingTime} minutes.`,
      );
    }

    // Find user
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { merchantProfile: true },
    });

    if (!user) {
      await this.handleFailedLogin(email, ipAddress, userAgent, 'User not found');
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      await this.handleFailedLogin(email, ipAddress, userAgent, 'Invalid password');
      throw new UnauthorizedException('Invalid credentials');
    }

    // Reset login attempts on successful login
    this.loginAttempts.delete(email);

    this.logger.log(`User logged in: ${user.id} - ${email}`);

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      merchantProfile: user.merchantProfile,
    };
  }

  private async handleFailedLogin(
    email: string,
    ipAddress?: string,
    userAgent?: string,
    reason?: string,
  ) {
    // Get or initialize attempt data
    const attemptData = this.loginAttempts.get(email) || { count: 0 };
    attemptData.count += 1;

    // Lock account after 3 failed attempts for 15 minutes
    if (attemptData.count >= 3) {
      attemptData.lockedUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
      this.logger.warn(`Account locked for ${email} due to multiple failed login attempts`);
    }

    this.loginAttempts.set(email, attemptData);

    // Log failed login attempt
    await this.auditService.logFailedLogin(
      email,
      ipAddress,
      userAgent,
      reason || 'Invalid credentials',
    );
  }
}
