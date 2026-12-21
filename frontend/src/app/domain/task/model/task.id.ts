import { Brand } from '../../shared/brand';

export type TaskId = Brand<string, 'TaskId'>;

export const toTaskId = (value: string): TaskId => value as TaskId;
