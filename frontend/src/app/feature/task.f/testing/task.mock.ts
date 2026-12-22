import { Audit } from '../../../shared/audit.f/domain/audit';
import { Task } from '../domain/model/task';
import { toTaskId } from '../domain/model/task.id';

export const mockTaskUrl = 'http://localhost:8080/api/tasks';
export const mockTaskResponse = {
  id: '1',
  title: 'écrire',
  done: false,
  audit: { createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
};
export const mockTaskListResponse = { _embedded: { tasks: [mockTaskResponse] } };
export const mockTaskId = toTaskId('1');
export const mockTask = new Task(
  mockTaskId,
  mockTaskResponse.title,
  mockTaskResponse.done,
  new Audit(new Date(mockTaskResponse.audit.createdAt), new Date(mockTaskResponse.audit.updatedAt)),
);
