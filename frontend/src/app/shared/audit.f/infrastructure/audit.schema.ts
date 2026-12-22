import { z } from 'zod';
import { Audit } from '../domain/audit';

const dateSchema = z.iso.datetime().transform((value) => new Date(value));

export const auditSchema = z
  .object({
    createdAt: dateSchema,
    updatedAt: dateSchema,
  })
  .transform(({ createdAt, updatedAt }) => new Audit(createdAt, updatedAt));
