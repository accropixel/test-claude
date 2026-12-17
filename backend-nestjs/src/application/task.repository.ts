import { Task } from '../domain/task';

export interface TaskRepository {
  save(task: Task): Promise<Task>;
  findById(id: string): Promise<Task | undefined>;
  findAll(): Promise<Task[]>;
  deleteById(id: string): Promise<void>;
}
