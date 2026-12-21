import { TestBed } from '@angular/core/testing';
import { TaskAbstractGateway } from '../../../domain/task/gateway/task.abstract-gateway';
import { toTaskId } from '../../../domain/task/model/task.id';
import { TaskStore } from '../task.store';
import { TaskFakeGateway } from "./task.fake-gateway";

describe('TaskStore', () => {
  let store: TaskStore;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [{ provide: TaskAbstractGateway, useClass: TaskFakeGateway }] });
    store = TestBed.inject(TaskStore);
  });

  it('[Create] adds a task and counts it as remaining', () => {
    store.add('écrire');
    expect(store.tasks().map((t) => t.title)).toEqual(['écrire']);
    expect(store.remaining()).toBe(1);
  });

  it('[Update] toggles a task', () => {
    store.add('écrire');
    store.toggle(toTaskId('1'));
    expect(store.tasks()[0].done).toBe(true);
    expect(store.remaining()).toBe(0);
  });

  it('[Update] renames a task', () => {
    store.add('avant');
    store.rename(toTaskId('1'), 'après');
    expect(store.tasks()[0].title).toBe('après');
  });

  it('[Delete] removes a task', () => {
    store.add('écrire');
    store.remove(toTaskId('1'));
    expect(store.tasks()).toEqual([]);
  });

  it('[Error] exposes errors', () => {
    (TestBed.inject(TaskAbstractGateway) as TaskFakeGateway).fail = true;
    store.add('x');
    expect(store.error()).toBe('boom');
  });
});
