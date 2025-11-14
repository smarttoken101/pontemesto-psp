import { Module } from '@nestjs/common';
import { MerchantsController } from './merchants.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [MerchantsController],
})
export class MerchantsModule {}

