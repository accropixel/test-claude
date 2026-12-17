import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskModule } from './infrastructure/config/task.module';
import { CreateTask1700000000000 } from './infrastructure/persistence/migrations/1700000000000-create-task';
import { TaskEntity } from './infrastructure/persistence/task.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: process.env.DB_PATH ?? 'data/todolist.db',
      entities: [TaskEntity],
      migrations: [CreateTask1700000000000],
      migrationsRun: true,
      synchronize: false,
      retryAttempts: 0,
    }),
    TaskModule,
  ],
})
export class AppModule {}
