import { z } from 'zod';
import { auditDtoSchema } from '../shared/audit.dto.schema';

export const updateTaskDtoSchema = z.object({
  title: z.string(),
  audit: auditDtoSchema,
});
