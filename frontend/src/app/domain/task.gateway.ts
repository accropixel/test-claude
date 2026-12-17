import { Observable } from 'rxjs';
import { Task } from './task';

export abstract class TaskGateway {
  abstract list(): Observable<Task[]>;
  abstract create(title: string): Observable<Task>;
  abstract update(id: string, title: string): Observable<Task>;
  abstract toggle(id: string): Observable<Task>;
  abstract remove(id: string): Observable<void>;
}
