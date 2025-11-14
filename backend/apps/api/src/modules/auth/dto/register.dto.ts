import { IsEmail, IsString, MinLength, IsNotEmpty } from 'class-validator';

export class RegisterMerchantDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsString()
  @IsNotEmpty()
  businessName!: string;

  @IsString()
  @IsNotEmpty()
  businessType!: string;

  @IsString()
  @IsNotEmpty()
  contactPhone!: string;

  @IsString()
  @IsNotEmpty()
  address!: string;

  @IsString()
  @IsNotEmpty()
  bankAccountNumber!: string;

  @IsString()
  @IsNotEmpty()
  bankName!: string;
}
