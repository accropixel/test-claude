import { Observable } from 'rxjs';
import { Task } from '../model/task';
import { TaskId } from '../model/task.id';
import { CreateTaskDto } from './task.create-dto';
import { UpdateTaskDto } from './task.update-dto';

export abstract class TaskAbstractGateway {
  abstract list(): Observable<readonly Task[]>;
  abstract create(dto: CreateTaskDto): Observable<Task>;
  abstract update(id: TaskId, dto: UpdateTaskDto): Observable<Task>;
  abstract toggle(id: TaskId): Observable<Task>;
  abstract remove(id: TaskId): Observable<void>;
}
