import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, TestRequest, provideHttpClientTesting } from '@angular/common/http/testing';
import { Observable } from 'rxjs';
import { Notification } from '../../../shared/notification.f/domain/notification';
import { NotificationAbstractService } from '../../../shared/notification.f/domain/notification.abstract-service';
import { InvalidResponseError } from '../../../shared/notification.f/infrastructure/invalid-response.error';
import { Task } from '../domain/model/task';
import { mockTask, mockTaskId, mockTaskListResponse, mockTaskResponse, mockTaskUrl } from '../testing/task.mock';
import { TaskRoute, taskApiErrors } from '../testing/task.api-errors';
import { TaskGateway } from './task.gateway';

const url = mockTaskUrl;
const staleBody = {
  ...mockTaskResponse,
  _embedded: { notifications: [{ code: 'STALE_UPDATE', message: 'conflit' }] },
};
const updatedAt = new Date('2026-01-01T00:00:00Z');

interface Route {
  route: TaskRoute;
  method: string;
  path: string;
  call: (gateway: TaskGateway) => Observable<unknown>;
  response: object | null;
}

const list: Route = { route: 'list', method: 'GET', path: '', call: (g) => g.list(), response: mockTaskListResponse };
const create: Route = {
  route: 'create',
  method: 'POST',
  path: '',
  call: (g) => g.create({ title: 'écrire' }),
  response: mockTaskResponse,
};
const update: Route = {
  route: 'update',
  method: 'PUT',
  path: '/1',
  call: (g) => g.update(mockTaskId, { title: 'nouveau', audit: { updatedAt } }),
  response: mockTaskResponse,
};
const toggle: Route = {
  route: 'toggle',
  method: 'PATCH',
  path: '/1/toggle',
  call: (g) => g.toggle(mockTaskId),
  response: mockTaskResponse,
};
const remove: Route = { route: 'remove', method: 'DELETE', path: '/1', call: (g) => g.remove(mockTaskId), response: null };

const invalidTaskBodies = [
  { cause: 'a field is missing', body: { id: '1', title: 'x', done: false } },
  { cause: 'a field has the wrong type', body: { ...mockTaskResponse, done: 'oui' } },
  { cause: 'a date is not ISO', body: { ...mockTaskResponse, audit: { ...mockTaskResponse.audit, createdAt: 'hier' } } },
  { cause: 'the body is empty', body: null },
];

describe('TaskGateway', () => {
  const notified: Notification[] = [];
  const coveredStatuses: Record<TaskRoute, number[]> = { list: [], create: [], update: [], toggle: [], remove: [] };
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

  const send = (r: Route): TestRequest => {
    r.call(gateway).subscribe({ error: () => undefined });
    return http.expectOne(`${url}${r.path}`);
  };

  const failure = (r: Route, respond: (req: TestRequest) => void): unknown => {
    let error: unknown;
    r.call(gateway).subscribe({ error: (e) => (error = e) });
    respond(http.expectOne(`${url}${r.path}`));
    return error;
  };

  const httpError = (r: Route, status: number, cause: string): void => {
    coveredStatuses[r.route].push(status);
    it(`error ${status} when ${cause}`, () => {
      const error = failure(r, (req) => req.flush({ message: 'erreur' }, { status, statusText: 'Erreur' }));
      expect(error).toBeInstanceOf(HttpErrorResponse);
      expect((error as HttpErrorResponse).status).toBe(status);
    });
  };

  const networkError = (r: Route): void => {
    it('error status 0 when the network is down', () => {
      const error = failure(r, (req) => req.error(new ProgressEvent('error')));
      expect(error).toBeInstanceOf(HttpErrorResponse);
      expect((error as HttpErrorResponse).status).toBe(0);
    });
  };

  const noNotification = (r: Route, body: object | null): void => {
    it('does not notify', () => {
      send(r).flush(body);
      expect(notified).toEqual([]);
    });
  };

  const invalidTaskResponses = (r: Route): void => {
    it.each(invalidTaskBodies)('error invalid response when $cause', ({ body }) => {
      expect(failure(r, (req) => req.flush(body))).toBeInstanceOf(InvalidResponseError);
    });
  };

  describe('[Create] create a task', () => {
    describe('[Call]', () => {
      it('sends POST with the title', () => {
        const req = send(create);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual({ title: 'écrire' });
        req.flush(mockTaskResponse);
      });
    });

    describe('[Response]', () => {
      it('returns a Task domain object with Date audit', () => {
        let result: Task | undefined;
        gateway.create({ title: 'écrire' }).subscribe((t) => (result = t));
        http.expectOne(url).flush(mockTaskResponse);
        expect(result).toBeInstanceOf(Task);
        expect(result).toEqual(mockTask);
        expect(result?.audit.createdAt).toBeInstanceOf(Date);
        expect(result?.audit.updatedAt).toBeInstanceOf(Date);
      });

      it('returns fields typed as readonly', () => {
        create.call(gateway).subscribe((task) => {
          // @ts-expect-error les champs sont readonly
          (task as Task).title = 'x';
        });
        http.expectOne(url).flush(mockTaskResponse);
      });
    });

    describe('[Notification]', () => {
      noNotification(create, staleBody);
    });

    describe('[Error]', () => {
      httpError(create, 400, 'the title is invalid');
      httpError(create, 500, 'the server fails');
      networkError(create);
      invalidTaskResponses(create);
    });
  });

  describe('[Read] get list of task', () => {
    describe('[Call]', () => {
      it('sends GET without body', () => {
        const req = send(list);
        expect(req.request.method).toBe('GET');
        expect(req.request.body).toBeNull();
        req.flush(mockTaskListResponse);
      });
    });

    describe('[Response]', () => {
      it('reads the tasks from the HAL _embedded.tasks and ignores _links', () => {
        let result: readonly Task[] | undefined;
        gateway.list().subscribe((tasks) => (result = tasks));
        http.expectOne(url).flush({ ...mockTaskListResponse, _links: { self: { href: url } } });
        expect(result).toEqual([mockTask]);
      });

      it('accepts an empty list', () => {
        let result: readonly Task[] | undefined;
        gateway.list().subscribe((tasks) => (result = tasks));
        http.expectOne(url).flush({ _embedded: { tasks: [] } });
        expect(result).toEqual([]);
      });

      it('returns a list and fields typed as readonly', () => {
        gateway.list().subscribe((tasks) => {
          // @ts-expect-error la liste est readonly
          tasks.push(mockTask);
          // @ts-expect-error les champs sont readonly
          tasks[0].title = 'x';
        });
        http.expectOne(url).flush(mockTaskListResponse);
      });
    });

    describe('[Notification]', () => {
      noNotification(list, mockTaskListResponse);
    });

    describe('[Error]', () => {
      httpError(list, 500, 'the server fails');
      networkError(list);

      it('error invalid response when the body is not HAL', () => {
        expect(failure(list, (req) => req.flush([mockTaskResponse]))).toBeInstanceOf(InvalidResponseError);
      });

      it('error invalid response when a task of the list is invalid', () => {
        expect(failure(list, (req) => req.flush({ _embedded: { tasks: [{ id: 1 }] } }))).toBeInstanceOf(
          InvalidResponseError,
        );
      });
    });
  });

  describe('[Update] rename a task', () => {
    describe('[Call]', () => {
      it('sends PUT with the title and the audit date as an ISO string', () => {
        const req = send(update);
        expect(req.request.method).toBe('PUT');
        expect(req.request.body).toEqual({ title: 'nouveau', audit: { updatedAt: '2026-01-01T00:00:00.000Z' } });
        req.flush(mockTaskResponse);
      });
    });

    describe('[Response]', () => {
      it('returns the updated Task domain object', () => {
        let result: Task | undefined;
        update.call(gateway).subscribe((t) => (result = t as Task));
        http.expectOne(`${url}/1`).flush({ ...mockTaskResponse, title: 'nouveau' });
        expect(result).toBeInstanceOf(Task);
        expect(result?.title).toBe('nouveau');
      });
    });

    describe('[Notification]', () => {
      it('notifies the embedded notifications', () => {
        send(update).flush(staleBody);
        expect(notified).toEqual([new Notification('STALE_UPDATE', 'conflit')]);
      });

      it('does not notify without embedded notifications', () => {
        send(update).flush(mockTaskResponse);
        expect(notified).toEqual([]);
      });
    });

    describe('[Error]', () => {
      httpError(update, 400, 'the title or the audit is invalid');
      httpError(update, 404, 'the task does not exist');
      httpError(update, 409, 'the task was modified in parallel');
      httpError(update, 500, 'the server fails');
      networkError(update);
      invalidTaskResponses(update);

      it('error invalid response when a notification is malformed, without notifying', () => {
        const error = failure(update, (req) =>
          req.flush({ ...mockTaskResponse, _embedded: { notifications: [{ code: 1 }] } }),
        );
        expect(error).toBeInstanceOf(InvalidResponseError);
        expect(notified).toEqual([]);
      });
    });
  });

  describe('[Update] toggle a task', () => {
    describe('[Call]', () => {
      it('sends PATCH on /toggle with an empty body', () => {
        const req = send(toggle);
        expect(req.request.method).toBe('PATCH');
        expect(req.request.body).toEqual({});
        req.flush(mockTaskResponse);
      });
    });

    describe('[Response]', () => {
      it('returns the toggled Task domain object', () => {
        let result: Task | undefined;
        toggle.call(gateway).subscribe((t) => (result = t as Task));
        http.expectOne(`${url}/1/toggle`).flush({ ...mockTaskResponse, done: true });
        expect(result).toBeInstanceOf(Task);
        expect(result?.done).toBe(true);
      });
    });

    describe('[Notification]', () => {
      noNotification(toggle, staleBody);
    });

    describe('[Error]', () => {
      httpError(toggle, 400, 'the id is not a UUID');
      httpError(toggle, 404, 'the task does not exist');
      httpError(toggle, 409, 'the task was modified in parallel');
      httpError(toggle, 500, 'the server fails');
      networkError(toggle);
      invalidTaskResponses(toggle);
    });
  });

  describe('[Delete] delete a task', () => {
    describe('[Call]', () => {
      it('sends DELETE on the task', () => {
        const req = send(remove);
        expect(req.request.method).toBe('DELETE');
        req.flush(null);
      });
    });

    describe('[Response]', () => {
      it('completes without a value', () => {
        let completed = false;
        remove.call(gateway).subscribe({ complete: () => (completed = true) });
        http.expectOne(`${url}/1`).flush(null);
        expect(completed).toBe(true);
      });
    });

    describe('[Notification]', () => {
      noNotification(remove, null);
    });

    describe('[Error]', () => {
      httpError(remove, 400, 'the id is not a UUID');
      httpError(remove, 404, 'the task does not exist');
      httpError(remove, 500, 'the server fails');
      networkError(remove);
    });
  });

  it('covers every known API error of every route', () => {
    for (const route of Object.keys(taskApiErrors) as TaskRoute[]) {
      expect([...coveredStatuses[route]].sort()).toEqual([...taskApiErrors[route]].sort());
    }
  });
});
