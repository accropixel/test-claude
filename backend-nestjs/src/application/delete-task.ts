import { TaskNotFoundException } from './task-not-found.exception';
import { TaskRepository } from './task.repository';

export class DeleteTask {
  constructor(private readonly repository: TaskRepository) {}

  async execute(id: string): Promise<void> {
    if (!(await this.repository.findById(id))) throw new TaskNotFoundException(id);
    await this.repository.deleteById(id);
  }
}
