import { Task } from '../domain/task';

export interface TaskResponse {
  id: string;
  title: string;
  done: boolean;
  createdAt: string;
}

export function toResponse(task: Task): TaskResponse {
  return { id: task.id, title: task.title, done: task.done, createdAt: task.createdAt.toISOString() };
}
