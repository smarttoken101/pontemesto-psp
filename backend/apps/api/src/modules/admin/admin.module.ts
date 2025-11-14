import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { ApplicationsModule } from '../applications/applications.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [ApplicationsModule, PrismaModule],
  controllers: [AdminController],
})
export class AdminModule {}


