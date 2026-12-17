import { randomUUID } from 'node:crypto';
import { InvalidTaskException } from './invalid-task.exception';

export const MAX_TITLE_LENGTH = 200;

export class Task {
  private constructor(
    readonly id: string,
    readonly title: string,
    readonly done: boolean,
    readonly createdAt: Date,
  ) {
    Object.freeze(this);
  }

  static create(title: unknown, now: Date): Task {
    return new Task(randomUUID(), validate(title), false, now);
  }

  static restore(id: string, title: string, done: boolean, createdAt: Date): Task {
    return new Task(id, validate(title), done, createdAt);
  }

  toggle(): Task {
    return new Task(this.id, this.title, !this.done, this.createdAt);
  }

  rename(newTitle: unknown): Task {
    return new Task(this.id, validate(newTitle), this.done, this.createdAt);
  }
}

function validate(title: unknown): string {
  if (typeof title !== 'string' || title.trim() === '') {
    throw new InvalidTaskException('Le titre ne peut pas être vide');
  }
  const trimmed = title.trim();
  if (trimmed.length > MAX_TITLE_LENGTH) {
    throw new InvalidTaskException(`Le titre dépasse ${MAX_TITLE_LENGTH} caractères`);
  }
  return trimmed;
}
