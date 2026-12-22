import { Brand } from '../../../../shared/generic.f/domain/brand';

export type TaskId = Brand<string, 'TaskId'>;

export const toTaskId = (value: string): TaskId => value as TaskId;
