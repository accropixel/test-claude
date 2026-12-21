import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Notification } from '../../domain/shared/notification';
import { NotificationAbstractService } from '../../domain/shared/notification.abstract-service';
import { Task } from '../../domain/task/model/task';
import { InvalidResponseError } from '../error/invalid-response.error';
import { mockTask, mockTaskId, mockTaskListResponse, mockTaskResponse, mockTaskUrl } from '../mock/task.mock';
import { TaskGateway } from './task.gateway';

const url = mockTaskUrl;
const raw = mockTaskResponse;
const task = mockTask;
const id = mockTaskId;

describe('TaskGateway', () => {
  const notified: Notification[] = [];
  let gateway: TaskGateway;
  let http: HttpTestingController;

  beforeEach(() => {
    notified.length = 0;
    TestBed.configureTestingModule({
      providers: [
        TaskGateway,
        { provide: NotificationAbstractService, useValue: { notify: (n: Notification) => notified.push(n) } },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    gateway = TestBed.inject(TaskGateway);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());


  it('[Create] Creates a task', () => {
    let result: Task | undefined;
    gateway.create({ title: 'écrire' }).subscribe((t) => (result = t));

    const req = http.expectOne(url);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ title: 'écrire' });
    req.flush(raw);
    expect(result).toEqual(task);
  });

  it('[Read] Lists the tasks', () => {
    let result: readonly Task[] | undefined;
    gateway.list().subscribe((tasks) => (result = tasks));

    const req = http.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush(mockTaskListResponse);
    expect(result).toEqual([task]);
  });

  it('[Error] Propagates HTTP errors', () => {
    let error: unknown;
    gateway.list().subscribe({ error: (e) => (error = e) });

    http.expectOne(url).flush('boom', { status: 500, statusText: 'Server Error' });
    expect(error).toBeTruthy();
  });

  it('[Update] Renames a task', () => {
    const updatedAt = new Date('2026-01-01T00:00:00Z');
    let result: Task | undefined;
    gateway.update(id, { title: 'nouveau', audit: { updatedAt } }).subscribe((t) => (result = t));

    const req = http.expectOne(`${url}/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ title: 'nouveau', audit: { updatedAt: '2026-01-01T00:00:00.000Z' } });
    req.flush({ ...raw, title: 'nouveau' });
    expect(result?.title).toBe('nouveau');
    expect(notified).toEqual([]);
  });

  it('[Update] Sends the embedded notifications to the NotificationService', () => {
    gateway.update(id, { title: 'x', audit: { updatedAt: new Date() } }).subscribe();

    http.expectOne(`${url}/1`).flush({
      ...raw,
      _embedded: { notifications: [{ code: 'STALE_UPDATE', message: 'conflit' }] },
    });
    expect(notified).toEqual([new Notification('STALE_UPDATE', 'conflit')]);
  });

  it('[Update] Toggles a task', () => {
    gateway.toggle(id).subscribe();

    const req = http.expectOne(`${url}/1/toggle`);
    expect(req.request.method).toBe('PATCH');
    req.flush({ ...raw, done: true });
  });

  it('[Delete] Removes a task', () => {
    gateway.remove(id).subscribe();

    const req = http.expectOne(`${url}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('[Error] Rejects a response that does not match the schema', () => {
    let error: unknown;
    gateway.list().subscribe({ error: (e) => (error = e) });

    http.expectOne(url).flush([{ id: 1, title: 'x' }]);
    expect(error).toBeInstanceOf(InvalidResponseError);
  });
});
