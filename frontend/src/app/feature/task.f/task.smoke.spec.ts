import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { NotificationAbstractService } from '../../shared/notification.f/domain/notification.abstract-service';
import { TaskStore } from './application/task.store';
import { mockTaskId, mockTaskListResponse, mockTaskResponse, mockTaskUrl } from './testing/task.mock';
import { TaskListComponent } from './presentation/task-list.component';
import { provideTask } from './task.providers';

// Jeu simple : cas nominaux seulement, composant → store → gateway → HTTP simulé.
// Même organisation que task.gateway.spec.ts ; [Notification] et [Error] sont dans le jeu complet.
describe('Task smoke', () => {
  let http: HttpTestingController;
  let el: HTMLElement;
  let render: () => void;

  const open = (): void => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: NotificationAbstractService, useValue: { notify: () => undefined } },
        provideTask(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(TaskListComponent);
    el = fixture.nativeElement;
    render = () => fixture.detectChanges();
    render();
  };

  const start = (tasks: readonly object[]): void => {
    open();
    http.expectOne({ method: 'GET', url: mockTaskUrl }).flush({ _embedded: { tasks } });
    render();
  };

  afterEach(() => http.verify());

  describe('[Create] create a task', () => {
    const submit = (): void => {
      (el.querySelector('input:not([type=checkbox])') as HTMLInputElement).value = 'écrire';
      el.querySelector('form')!.dispatchEvent(new Event('submit'));
    };

    it('[Call] sends POST with the title', () => {
      start([]);
      submit();
      const req = http.expectOne({ method: 'POST', url: mockTaskUrl });
      expect(req.request.body).toEqual({ title: 'écrire' });
      req.flush(mockTaskResponse);
    });

    it('[Response] shows the new task and counts it as remaining', () => {
      start([]);
      submit();
      http.expectOne({ method: 'POST', url: mockTaskUrl }).flush(mockTaskResponse);
      render();
      expect(el.querySelector('li span')?.textContent).toBe('écrire');
      expect(el.textContent).toContain('1 tâche(s) restante(s)');
    });
  });

  describe('[Read] get list of task', () => {
    it('[Call] sends GET when the page opens', () => {
      open();
      http.expectOne({ method: 'GET', url: mockTaskUrl }).flush(mockTaskListResponse);
    });

    it('[Response] shows the tasks', () => {
      start([mockTaskResponse]);
      expect(el.querySelector('li span')?.textContent).toBe('écrire');
    });
  });

  describe('[Update] rename a task', () => {
    it('[Call] sends PUT with the new title and the current audit date', () => {
      start([mockTaskResponse]);
      TestBed.inject(TaskStore).rename(mockTaskId, 'nouveau');
      const req = http.expectOne({ method: 'PUT', url: `${mockTaskUrl}/1` });
      expect(req.request.body).toEqual({ title: 'nouveau', audit: { updatedAt: mockTaskResponse.audit.updatedAt.replace('Z', '.000Z') } });
      req.flush(mockTaskResponse);
    });

    it('[Response] shows the new title', () => {
      start([mockTaskResponse]);
      TestBed.inject(TaskStore).rename(mockTaskId, 'nouveau');
      http.expectOne({ method: 'PUT', url: `${mockTaskUrl}/1` }).flush({ ...mockTaskResponse, title: 'nouveau' });
      render();
      expect(el.querySelector('li span')?.textContent).toBe('nouveau');
    });
  });

  describe('[Update] toggle a task', () => {
    const check = (): void => {
      el.querySelector('input[type=checkbox]')!.dispatchEvent(new Event('change'));
    };

    it('[Call] sends PATCH on /toggle', () => {
      start([mockTaskResponse]);
      check();
      http.expectOne({ method: 'PATCH', url: `${mockTaskUrl}/1/toggle` }).flush({ ...mockTaskResponse, done: true });
    });

    it('[Response] marks the task as done and no longer counts it as remaining', () => {
      start([mockTaskResponse]);
      check();
      http.expectOne({ method: 'PATCH', url: `${mockTaskUrl}/1/toggle` }).flush({ ...mockTaskResponse, done: true });
      render();
      expect(el.querySelector('li')?.classList).toContain('done');
      expect(el.textContent).toContain('0 tâche(s) restante(s)');
    });
  });

  describe('[Delete] delete a task', () => {
    const click = (): void => (el.querySelector('li button') as HTMLButtonElement).click();

    it('[Call] sends DELETE', () => {
      start([mockTaskResponse]);
      click();
      http.expectOne({ method: 'DELETE', url: `${mockTaskUrl}/1` }).flush(null);
    });

    it('[Response] removes the task from the list', () => {
      start([mockTaskResponse]);
      click();
      http.expectOne({ method: 'DELETE', url: `${mockTaskUrl}/1` }).flush(null);
      render();
      expect(el.textContent).toContain('Aucune tâche');
    });
  });
});
