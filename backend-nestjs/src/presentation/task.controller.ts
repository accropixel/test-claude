import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Put,
} from '@nestjs/common';
import { CreateTask } from '../application/create-task';
import { DeleteTask } from '../application/delete-task';
import { ListTasks } from '../application/list-tasks';
import { ToggleTask } from '../application/toggle-task';
import { UpdateTask } from '../application/update-task';
import { TaskRequest } from './task.request';
import { TaskResponse, toResponse } from './task.response';

@Controller('api/tasks')
export class TaskController {
  constructor(
    private readonly createTask: CreateTask,
    private readonly listTasks: ListTasks,
    private readonly toggleTask: ToggleTask,
    private readonly updateTask: UpdateTask,
    private readonly deleteTask: DeleteTask,
  ) {}

  @Get()
  async list(): Promise<TaskResponse[]> {
    return (await this.listTasks.execute()).map(toResponse);
  }

  @Post()
  async create(@Body() request: TaskRequest): Promise<TaskResponse> {
    return toResponse(await this.createTask.execute(request?.title));
  }

  @Put(':id')
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() request: TaskRequest): Promise<TaskResponse> {
    return toResponse(await this.updateTask.execute(id, request?.title));
  }

  @Patch(':id/toggle')
  async toggle(@Param('id', ParseUUIDPipe) id: string): Promise<TaskResponse> {
    return toResponse(await this.toggleTask.execute(id));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.deleteTask.execute(id);
  }
}
