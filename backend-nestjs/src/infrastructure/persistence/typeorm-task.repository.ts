import { Repository } from 'typeorm';
import { TaskRepository } from '../../application/task.repository';
import { Task } from '../../domain/task';
import { TaskEntity } from './task.entity';

export class TypeOrmTaskRepository implements TaskRepository {
  constructor(private readonly orm: Repository<TaskEntity>) {}

  async save(task: Task): Promise<Task> {
    await this.orm.save(toEntity(task));
    return task;
  }

  async findById(id: string): Promise<Task | undefined> {
    const entity = await this.orm.findOneBy({ id });
    return entity ? toTask(entity) : undefined;
  }

  async findAll(): Promise<Task[]> {
    const entities = await this.orm.find({ order: { createdAt: 'ASC' } });
    return entities.map(toTask);
  }

  async deleteById(id: string): Promise<void> {
    await this.orm.delete({ id });
  }
}

function toEntity(task: Task): TaskEntity {
  return Object.assign(new TaskEntity(), {
    id: task.id,
    title: task.title,
    done: task.done,
    createdAt: task.createdAt,
  });
}

function toTask(e: TaskEntity): Task {
  return Task.restore(e.id, e.title, e.done, new Date(e.createdAt));
}
