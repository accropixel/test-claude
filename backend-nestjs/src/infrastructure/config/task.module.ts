import { Module } from '@nestjs/common';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTask } from '../../application/create-task';
import { DeleteTask } from '../../application/delete-task';
import { ListTasks } from '../../application/list-tasks';
import { TaskRepository } from '../../application/task.repository';
import { ToggleTask } from '../../application/toggle-task';
import { UpdateTask } from '../../application/update-task';
import { TaskController } from '../../presentation/task.controller';
import { TaskEntity } from '../persistence/task.entity';
import { TypeOrmTaskRepository } from '../persistence/typeorm-task.repository';

export const TASK_REPOSITORY = 'TASK_REPOSITORY';

const repo = { inject: [TASK_REPOSITORY] };

@Module({
  imports: [TypeOrmModule.forFeature([TaskEntity])],
  controllers: [TaskController],
  providers: [
    {
      provide: TASK_REPOSITORY,
      useFactory: (orm: Repository<TaskEntity>) => new TypeOrmTaskRepository(orm),
      inject: [getRepositoryToken(TaskEntity)],
    },
    { provide: CreateTask, useFactory: (r: TaskRepository) => new CreateTask(r, () => new Date()), ...repo },
    { provide: ListTasks, useFactory: (r: TaskRepository) => new ListTasks(r), ...repo },
    { provide: ToggleTask, useFactory: (r: TaskRepository) => new ToggleTask(r), ...repo },
    { provide: UpdateTask, useFactory: (r: TaskRepository) => new UpdateTask(r), ...repo },
    { provide: DeleteTask, useFactory: (r: TaskRepository) => new DeleteTask(r), ...repo },
  ],
})
export class TaskModule {}
