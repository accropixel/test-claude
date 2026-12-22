import { TestBed } from '@angular/core/testing';
import { TaskAbstractGateway } from '../domain/gateway/task.abstract-gateway';
import { TaskFakeGateway } from '../testing/task.fake-gateway';
import { mockTask } from '../testing/task.mock';
import { Task } from '../domain/model/task';
import { TaskListComponent } from './task-list.component';

// Composant isolé : store réel, gateway factice (pas de HTTP).
describe('TaskListComponent', () => {
  let gateway: TaskFakeGateway;
  let el: HTMLElement;
  let render: () => void;

  const open = (tasks: Task[] = []): void => {
    TestBed.configureTestingModule({ providers: [{ provide: TaskAbstractGateway, useClass: TaskFakeGateway }] });
    gateway = TestBed.inject(TaskAbstractGateway) as TaskFakeGateway;
    gateway.tasks = tasks;
    const fixture = TestBed.createComponent(TaskListComponent);
    el = fixture.nativeElement;
    render = () => fixture.detectChanges();
    render();
  };

  const input = () => el.querySelector('input:not([type=checkbox])') as HTMLInputElement;
  const submit = (value: string): void => {
    input().value = value;
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    render();
  };
  const rows = () => Array.from(el.querySelectorAll('li'));
  const done = new Task(mockTask.id, 'fini', true, mockTask.audit);

  describe('[Display] list', () => {
    it('[Render] shows the title', () => {
      open();
      expect(el.querySelector('h1')?.textContent).toBe('Ma todolist');
    });

    it('[Render] shows a placeholder when there is no task', () => {
      open();
      expect(rows().map((r) => r.textContent?.trim())).toEqual(['Aucune tâche']);
    });

    it('[Render] shows one row per task', () => {
      open([mockTask, done]);
      expect(rows().map((r) => r.querySelector('span')?.textContent)).toEqual(['écrire', 'fini']);
    });

    it('[Render] marks done tasks with the done class and a checked box', () => {
      open([mockTask, done]);
      expect(rows().map((r) => r.classList.contains('done'))).toEqual([false, true]);
      expect(rows().map((r) => (r.querySelector('[type=checkbox]') as HTMLInputElement).checked)).toEqual([false, true]);
    });

    it('[Render] labels each checkbox for accessibility', () => {
      open([mockTask]);
      expect(rows()[0].querySelector('[type=checkbox]')?.getAttribute('aria-label')).toBe('Terminer écrire');
    });

    it('[Render] counts the remaining tasks', () => {
      open([mockTask, done]);
      expect(el.querySelector('p:last-of-type')?.textContent).toBe('1 tâche(s) restante(s)');
    });

    it('[Render] shows no error by default', () => {
      open();
      expect(el.querySelector('[role=alert]')).toBeNull();
    });
  });

  describe('[Create] add a task', () => {
    it('[Action] adds the trimmed title and clears the field', () => {
      open();
      submit('  nouvelle  ');
      expect(rows().map((r) => r.querySelector('span')?.textContent)).toEqual(['nouvelle']);
      expect(input().value).toBe('');
    });

    it('[Action] ignores a blank title', () => {
      open();
      submit('   ');
      expect(gateway.tasks).toEqual([]);
      expect(rows().map((r) => r.textContent?.trim())).toEqual(['Aucune tâche']);
    });

    it('[Error] shows the error and keeps the typed title when creation fails', () => {
      open();
      gateway.fail = true;
      submit('nouvelle');
      expect(el.querySelector('[role=alert]')?.textContent).toBeTruthy();
      expect(input().value).toBe('nouvelle');
    });
  });

  describe('[Update] toggle a task', () => {
    it('[Action] toggles when the checkbox changes', () => {
      open([mockTask]);
      (rows()[0].querySelector('[type=checkbox]') as HTMLInputElement).dispatchEvent(new Event('change'));
      render();
      expect(rows()[0].classList.contains('done')).toBe(true);
      expect(el.querySelector('p:last-of-type')?.textContent).toBe('0 tâche(s) restante(s)');
    });
  });

  describe('[Delete] remove a task', () => {
    it('[Action] removes the row when clicking Supprimer', () => {
      open([mockTask]);
      (rows()[0].querySelector('button') as HTMLButtonElement).click();
      render();
      expect(rows().map((r) => r.textContent?.trim())).toEqual(['Aucune tâche']);
    });
  });
});
