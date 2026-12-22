import { TestBed } from '@angular/core/testing';
import { TaskAbstractGateway } from '../domain/gateway/task.abstract-gateway';
import { TaskFakeGateway } from '../testing/task.fake-gateway';
import { mockTask } from '../testing/task.mock';
import { Task } from '../domain/model/task';
import { taskView } from '../testing/task.selectors';
import { TaskListComponent } from './task-list.component';

// Composant isolé : store réel, gateway factice (pas de HTTP).
describe('TaskListComponent', () => {
  let gateway: TaskFakeGateway;
  let view: ReturnType<typeof taskView>;
  let render: () => void;

  const open = (tasks: Task[] = []): void => {
    TestBed.configureTestingModule({ providers: [{ provide: TaskAbstractGateway, useClass: TaskFakeGateway }] });
    gateway = TestBed.inject(TaskAbstractGateway) as TaskFakeGateway;
    gateway.tasks = tasks;
    const fixture = TestBed.createComponent(TaskListComponent);
    view = taskView(fixture.nativeElement);
    render = () => fixture.detectChanges();
    render();
  };

  const submit = (value: string): void => {
    view.titleInput().value = value;
    view.form().dispatchEvent(new Event('submit'));
    render();
  };
  const done = new Task(mockTask.id, 'fini', true, mockTask.audit);

  describe('[Display] list', () => {
    it('[Render] shows the title', () => {
      open();
      expect(view.title()?.textContent).toBe('Ma todolist');
    });

    it('[Render] shows a placeholder when there is no task', () => {
      open();
      expect(view.rows()).toEqual([]);
      expect(view.empty()?.textContent).toBe('Aucune tâche');
    });

    it('[Render] shows one row per task', () => {
      open([mockTask, done]);
      expect(view.rowTitles()).toEqual(['écrire', 'fini']);
    });

    it('[Render] marks done tasks with the done class and a checked box', () => {
      open([mockTask, done]);
      expect(view.rows().map((r) => r.classList.contains('done'))).toEqual([false, true]);
      expect(view.rows().map((_, i) => view.checkbox(i).checked)).toEqual([false, true]);
    });

    it('[Render] labels each checkbox for accessibility', () => {
      open([mockTask]);
      expect(view.checkbox().getAttribute('aria-label')).toBe('Terminer écrire');
    });

    it('[Render] counts the remaining tasks', () => {
      open([mockTask, done]);
      expect(view.remaining()?.textContent).toBe('1 tâche(s) restante(s)');
    });

    it('[Render] shows no error by default', () => {
      open();
      expect(view.error()).toBeNull();
    });
  });

  describe('[Create] add a task', () => {
    it('[Action] adds the trimmed title and clears the field', () => {
      open();
      submit('  nouvelle  ');
      expect(view.rowTitles()).toEqual(['nouvelle']);
      expect(view.titleInput().value).toBe('');
    });

    it('[Action] ignores a blank title', () => {
      open();
      submit('   ');
      expect(gateway.tasks).toEqual([]);
      expect(view.rows()).toEqual([]);
      expect(view.empty()?.textContent).toBe('Aucune tâche');
    });

    it('[Error] shows the error and keeps the typed title when creation fails', () => {
      open();
      gateway.fail = true;
      submit('nouvelle');
      expect(view.error()?.textContent).toBeTruthy();
      expect(view.titleInput().value).toBe('nouvelle');
    });
  });

  describe('[Update] toggle a task', () => {
    it('[Action] toggles when the checkbox changes', () => {
      open([mockTask]);
      view.checkbox().dispatchEvent(new Event('change'));
      render();
      expect(view.rows()[0].classList.contains('done')).toBe(true);
      expect(view.remaining()?.textContent).toBe('0 tâche(s) restante(s)');
    });
  });

  describe('[Delete] remove a task', () => {
    it('[Action] removes the row when clicking Supprimer', () => {
      open([mockTask]);
      view.deleteButton().click();
      render();
      expect(view.rows()).toEqual([]);
      expect(view.empty()?.textContent).toBe('Aucune tâche');
    });
  });
});
