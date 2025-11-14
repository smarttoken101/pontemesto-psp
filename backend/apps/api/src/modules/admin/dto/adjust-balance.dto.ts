import { IsEnum, IsNumber, IsString, IsNotEmpty, Min, MinLength } from 'class-validator';

export class AdjustBalanceDto {
  @IsEnum(['ADD', 'REMOVE'])
  type!: 'ADD' | 'REMOVE';

  @IsNumber()
  @Min(0.01)
  amount!: number;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  reason!: string;
}

