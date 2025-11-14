import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { EmailModule } from '../email/email.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [EmailModule, AuditModule],
  providers: [AdminService],
  exports: [AdminService],
})
export class ApplicationsModule {}

