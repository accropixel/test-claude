import { of, throwError } from 'rxjs';
import { UpdateTaskDto } from "../domain/gateway/task.update-dto";
import { TaskAbstractGateway } from "../domain/gateway/task.abstract-gateway";
import { Audit } from "../../../shared/audit.f/domain/audit";
import { Task } from "../domain/model/task";
import { CreateTaskDto } from "../domain/gateway/task.create-dto";
import { TaskId, toTaskId } from "../domain/model/task.id";

export class TaskFakeGateway extends TaskAbstractGateway {
  tasks: Task[] = [];
  fail = false;

  list() {
    return of(this.tasks);
  }
  create({ title }: CreateTaskDto) {
    if (this.fail) return throwError(() => new Error('boom'));
    const now = new Date('2026-01-01T00:00:00Z');
    const task = new Task(toTaskId(String(this.tasks.length + 1)), title, false, new Audit(now, now));
    this.tasks = [...this.tasks, task];
    return of(task);
  }
  update(id: TaskId, { title }: UpdateTaskDto) {
    const t = this.tasks.find((x) => x.id === id)!;
    return of(new Task(t.id, title, t.done, t.audit));
  }
  toggle(id: TaskId) {
    const t = this.tasks.find((x) => x.id === id)!;
    return of(new Task(t.id, t.title, !t.done, t.audit));
  }
  remove() {
    return of(undefined);
  }
}
