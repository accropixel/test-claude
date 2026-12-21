import { AuditDto } from '../../shared/audit.dto';

export interface UpdateTaskDto {
  readonly title: string;
  readonly audit: AuditDto;
}
