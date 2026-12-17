import { Task } from '../domain/task';
import { TaskNotFoundException } from './task-not-found.exception';
import { TaskRepository } from './task.repository';

export class ToggleTask {
  constructor(private readonly repository: TaskRepository) {}

  async execute(id: string): Promise<Task> {
    const task = await this.repository.findById(id);
    if (!task) throw new TaskNotFoundException(id);
    return this.repository.save(task.toggle());
  }
}
