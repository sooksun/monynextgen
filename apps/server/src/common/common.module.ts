import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLog } from './entities/audit-log.entity';
import { Approval } from './entities/approval.entity';
import { AuditService } from './services/audit.service';
import { ApprovalService } from './services/approval.service';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([AuditLog, Approval]),
  ],
  providers: [AuditService, ApprovalService],
  exports: [AuditService, ApprovalService],
})
export class CommonModule {}