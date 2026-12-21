import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { TaskAbstractGateway } from '../../domain/task/gateway/task.abstract-gateway';
import { Task } from '../../domain/task/model/task';
import { TaskId } from '../../domain/task/model/task.id';

@Injectable({ providedIn: 'root' })
export class TaskStore {
  private readonly gateway = inject(TaskAbstractGateway);
  private readonly _tasks = signal<readonly Task[]>([]);
  private readonly _error = signal<string | null>(null);

  readonly tasks = this._tasks.asReadonly();
  readonly error = this._error.asReadonly();
  readonly remaining = computed(() => this._tasks().filter((t) => !t.done).length);

  load(): void {
    this.run(this.gateway.list(), (tasks) => this._tasks.set(tasks));
  }

  add(title: string, onSuccess?: () => void): void {
    this.run(this.gateway.create({ title }), (task) => {
      this._tasks.update((tasks) => [...tasks, task]);
      onSuccess?.();
    });
  }

  rename(id: TaskId, title: string): void {
    const current = this._tasks().find((t) => t.id === id);
    if (!current) {
      this._error.set('Tâche introuvable');
      return;
    }
    this.run(this.gateway.update(id, { title, audit: { updatedAt: current.audit.updatedAt } }), (task) => this.replace(task));
  }

  toggle(id: TaskId): void {
    this.run(this.gateway.toggle(id), (task) => this.replace(task));
  }

  remove(id: TaskId): void {
    this.run(this.gateway.remove(id), () =>
      this._tasks.update((tasks) => tasks.filter((t) => t.id !== id)),
    );
  }

  private replace(task: Task): void {
    this._tasks.update((tasks) => tasks.map((t) => (t.id === task.id ? task : t)));
  }

  private run<T>(source: Observable<T>, onNext: (value: T) => void): void {
    this._error.set(null);
    source.subscribe({
      next: onNext,
      error: (e) => this._error.set(e instanceof Error ? e.message : 'Erreur inattendue'),
    });
  }
}
