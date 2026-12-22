import { AuditDto } from '../../../../shared/audit.f/domain/audit.dto';

export interface UpdateTaskDto {
  readonly title: string;
  readonly audit: AuditDto;
}
