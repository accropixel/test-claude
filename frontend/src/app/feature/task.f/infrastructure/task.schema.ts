import { z } from 'zod';
import { Task } from '../domain/model/task';
import { toTaskId } from '../domain/model/task.id';
import { auditSchema } from '../../../shared/audit.f/infrastructure/audit.schema';

const taskShape = {
  id: z.string(),
  title: z.string(),
  done: z.boolean(),
  audit: auditSchema,
};

export const taskSchema = z
  .object(taskShape)
  .transform(({ id, title, done, audit }) => new Task(toTaskId(id), title, done, audit));

// Réponses HAL : les tâches sont dans `_embedded.tasks`.
export const taskListSchema = z
  .object({ _embedded: z.object({ tasks: z.array(taskSchema) }) })
  .transform((resource) => resource._embedded.tasks);
