import { Task } from '../../domain/task/model/task';
import { Notification } from '../../domain/shared/notification';
import { InvalidResponseError } from '../error/invalid-response.error';
import { notificationsSchema } from '../shared/notification.schema';
import { taskListSchema, taskSchema } from './task.schema';

export function mapTask(body: unknown): Readonly<Task> {
  const parsed = taskSchema.safeParse(body);
  if (!parsed.success) throw new InvalidResponseError();
  return parsed.data;
}

export function mapTasks(body: unknown): readonly Readonly<Task>[] {
  const parsed = taskListSchema.safeParse(body);
  if (!parsed.success) throw new InvalidResponseError();
  return parsed.data;
}

export function mapNotifications(body: unknown): readonly Notification[] {
  const parsed = notificationsSchema.safeParse(body);
  if (!parsed.success) throw new InvalidResponseError();
  return parsed.data;
}
