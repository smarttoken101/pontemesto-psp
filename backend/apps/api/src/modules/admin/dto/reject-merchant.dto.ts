import { IsString, IsNotEmpty, MinLength } from 'class-validator';

export class RejectMerchantDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  reason!: string;
}

