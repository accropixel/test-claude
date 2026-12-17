import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Task } from '../domain/task';
import { HttpTaskGateway } from './http-task.gateway';

const url = 'http://localhost:8080/api/tasks';
const task: Task = { id: '1', title: 'écrire', done: false, createdAt: '2026-01-01T00:00:00Z' };

describe('HttpTaskGateway', () => {
  let gateway: HttpTaskGateway;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [HttpTaskGateway, provideHttpClient(), provideHttpClientTesting()],
    });
    gateway = TestBed.inject(HttpTaskGateway);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lists tasks with GET', () => {
    let result: Task[] | undefined;
    gateway.list().subscribe((tasks) => (result = tasks));

    const req = http.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush([task]);
    expect(result).toEqual([task]);
  });

  it('creates a task with POST', () => {
    let result: Task | undefined;
    gateway.create('écrire').subscribe((t) => (result = t));

    const req = http.expectOne(url);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ title: 'écrire' });
    req.flush(task);
    expect(result).toEqual(task);
  });

  it('renames a task with PUT', () => {
    gateway.update('1', 'nouveau').subscribe();

    const req = http.expectOne(`${url}/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ title: 'nouveau' });
    req.flush({ ...task, title: 'nouveau' });
  });

  it('toggles a task with PATCH', () => {
    gateway.toggle('1').subscribe();

    const req = http.expectOne(`${url}/1/toggle`);
    expect(req.request.method).toBe('PATCH');
    req.flush({ ...task, done: true });
  });

  it('removes a task with DELETE', () => {
    gateway.remove('1').subscribe();

    const req = http.expectOne(`${url}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('propagates HTTP errors', () => {
    let error: unknown;
    gateway.list().subscribe({ error: (e) => (error = e) });

    http.expectOne(url).flush('boom', { status: 500, statusText: 'Server Error' });
    expect(error).toBeTruthy();
  });
});
