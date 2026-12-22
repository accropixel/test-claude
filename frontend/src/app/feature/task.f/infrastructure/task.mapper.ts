import { Task } from '../domain/model/task';
import { Notification } from '../../../shared/notification.f/domain/notification';
import { InvalidResponseError } from '../../../shared/notification.f/infrastructure/invalid-response.error';
import { notificationsSchema } from '../../../shared/notification.f/infrastructure/notification.schema';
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
