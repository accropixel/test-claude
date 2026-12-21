import { Audit } from '../../shared/audit';
import { TaskId } from './task.id';

export class Task {
  constructor(
    readonly id: TaskId,
    readonly title: string,
    readonly done: boolean,
    readonly audit: Audit,
  ) {}
}
