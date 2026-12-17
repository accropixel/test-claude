import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Task } from '../domain/task';
import { TaskGateway } from '../domain/task.gateway';

@Injectable()
export class HttpTaskGateway extends TaskGateway {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api/tasks';

  list(): Observable<Task[]> {
    return this.http.get<Task[]>(this.baseUrl);
  }

  create(title: string): Observable<Task> {
    return this.http.post<Task>(this.baseUrl, { title });
  }

  update(id: string, title: string): Observable<Task> {
    return this.http.put<Task>(`${this.baseUrl}/${id}`, { title });
  }

  toggle(id: string): Observable<Task> {
    return this.http.patch<Task>(`${this.baseUrl}/${id}/toggle`, {});
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
