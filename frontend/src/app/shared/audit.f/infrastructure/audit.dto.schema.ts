import { z } from 'zod';

export const auditDtoSchema = z.object({
  updatedAt: z.date().transform((date) => date.toISOString()),
});
