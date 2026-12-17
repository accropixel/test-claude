import { Task } from '../domain/task';
import { TaskRepository } from './task.repository';

export class ListTasks {
  constructor(private readonly repository: TaskRepository) {}

  execute(): Promise<Task[]> {
    return this.repository.findAll();
  }
}
