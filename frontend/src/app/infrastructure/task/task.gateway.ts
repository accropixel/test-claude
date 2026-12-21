import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import { NotificationAbstractService } from '../../domain/shared/notification.abstract-service';
import { CreateTaskDto } from '../../domain/task/gateway/task.create-dto';
import { TaskAbstractGateway } from '../../domain/task/gateway/task.abstract-gateway';
import { UpdateTaskDto } from '../../domain/task/gateway/task.update-dto';
import { Task } from '../../domain/task/model/task';
import { TaskId } from '../../domain/task/model/task.id';
import { mapNotifications, mapTask, mapTasks } from './task.mapper';
import { updateTaskDtoSchema } from './task.update-dto.schema';

@Injectable()
export class TaskGateway extends TaskAbstractGateway {
  private readonly http = inject(HttpClient);
  private readonly notifications = inject(NotificationAbstractService);
  private readonly baseUrl = 'http://localhost:8080/api/tasks';

  list(): Observable<readonly Task[]> {
    return this.http.get<unknown>(this.baseUrl).pipe(map(mapTasks));
  }

  create(dto: CreateTaskDto): Observable<Task> {
    return this.http.post<unknown>(this.baseUrl, dto).pipe(map(mapTask));
  }

  update(id: TaskId, dto: UpdateTaskDto): Observable<Task> {
    const body = updateTaskDtoSchema.parse(dto);
    return this.http.put<unknown>(`${this.baseUrl}/${id}`, body).pipe(
      tap((response) => mapNotifications(response).forEach((n) => this.notifications.notify(n))),
      map(mapTask),
    );
  }

  toggle(id: TaskId): Observable<Task> {
    return this.http.patch<unknown>(`${this.baseUrl}/${id}/toggle`, {}).pipe(map(mapTask));
  }

  remove(id: TaskId): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
