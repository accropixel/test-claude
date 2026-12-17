import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { TaskGateway } from './domain/task.gateway';
import { HttpTaskGateway } from './infrastructure/http-task.gateway';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    { provide: TaskGateway, useClass: HttpTaskGateway },
  ],
};
