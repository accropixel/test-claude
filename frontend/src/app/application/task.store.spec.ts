import { of, throwError } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { Task } from '../domain/task';
import { TaskGateway } from '../domain/task.gateway';
import { TaskStore } from './task.store';

class FakeGateway extends TaskGateway {
  tasks: Task[] = [];
  fail = false;

  list() {
    return of(this.tasks);
  }
  create(title: string) {
    if (this.fail) return throwError(() => new Error('boom'));
    const task = { id: String(this.tasks.length + 1), title, done: false, createdAt: '2026-01-01T00:00:00Z' };
    this.tasks = [...this.tasks, task];
    return of(task);
  }
  update(id: string, title: string) {
    return of({ ...this.tasks.find((t) => t.id === id)!, title });
  }
  toggle(id: string) {
    const t = this.tasks.find((x) => x.id === id)!;
    return of({ ...t, done: !t.done });
  }
  remove() {
    return of(undefined);
  }
}

describe('TaskStore', () => {
  let store: TaskStore;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [{ provide: TaskGateway, useClass: FakeGateway }] });
    store = TestBed.inject(TaskStore);
  });

  it('adds a task and counts it as remaining', () => {
    store.add('écrire');
    expect(store.tasks().map((t) => t.title)).toEqual(['écrire']);
    expect(store.remaining()).toBe(1);
  });

  it('toggles a task', () => {
    store.add('écrire');
    store.toggle('1');
    expect(store.tasks()[0].done).toBe(true);
    expect(store.remaining()).toBe(0);
  });

  it('removes a task', () => {
    store.add('écrire');
    store.remove('1');
    expect(store.tasks()).toEqual([]);
  });

  it('exposes errors', () => {
    (TestBed.inject(TaskGateway) as FakeGateway).fail = true;
    store.add('x');
    expect(store.error()).toBe('boom');
  });
});
