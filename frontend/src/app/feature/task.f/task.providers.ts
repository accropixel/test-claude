import { Provider } from '@angular/core';
import { TaskAbstractGateway } from './domain/gateway/task.abstract-gateway';
import { TaskGateway } from './infrastructure/task.gateway';

export const provideTask = (): Provider[] => [{ provide: TaskAbstractGateway, useClass: TaskGateway }];
