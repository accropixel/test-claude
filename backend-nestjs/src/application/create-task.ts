import { Task } from '../domain/task';
import { TaskRepository } from './task.repository';

export class CreateTask {
  constructor(
    private readonly repository: TaskRepository,
    private readonly clock: () => Date,
  ) {}

  execute(title: unknown): Promise<Task> {
    return this.repository.save(Task.create(title, this.clock()));
  }
}
