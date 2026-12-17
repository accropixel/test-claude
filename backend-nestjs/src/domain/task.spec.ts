import { InvalidTaskException } from './invalid-task.exception';
import { MAX_TITLE_LENGTH, Task } from './task';

const now = new Date('2026-01-01T00:00:00Z');

describe('Task', () => {
  it('se crée non terminée avec un titre nettoyé', () => {
    const task = Task.create('  Acheter du pain ', now);
    expect(task.title).toBe('Acheter du pain');
    expect(task.done).toBe(false);
    expect(task.createdAt).toBe(now);
  });

  it.each([undefined, null, '', '   ', 42])('refuse le titre %p', (title) => {
    expect(() => Task.create(title, now)).toThrow(InvalidTaskException);
  });

  it('refuse un titre trop long', () => {
    expect(() => Task.create('a'.repeat(MAX_TITLE_LENGTH + 1), now)).toThrow(InvalidTaskException);
    expect(Task.create('a'.repeat(MAX_TITLE_LENGTH), now).title).toHaveLength(MAX_TITLE_LENGTH);
  });

  it('est immuable : toggle et rename renvoient une nouvelle tâche', () => {
    const task = Task.create('a', now);
    expect(task.toggle().done).toBe(true);
    expect(task.done).toBe(false);
    expect(task.rename('b').title).toBe('b');
    expect(task.title).toBe('a');
  });
});
