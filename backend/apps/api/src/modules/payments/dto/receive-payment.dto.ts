import { IsEnum, IsNumber, IsString, IsOptional, Min } from 'class-validator';
import { PaymentMethod } from '@prisma/client';

export class ReceivePaymentDto {
  @IsNumber()
  @Min(0.01)
  amount!: number;

  @IsEnum(PaymentMethod)
  paymentMethod!: PaymentMethod;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  customerEmail?: string;
}

