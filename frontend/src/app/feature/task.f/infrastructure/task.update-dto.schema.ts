import { z } from 'zod';
import { auditDtoSchema } from '../../../shared/audit.f/infrastructure/audit.dto.schema';

export const updateTaskDtoSchema = z.object({
  title: z.string(),
  audit: auditDtoSchema,
});
