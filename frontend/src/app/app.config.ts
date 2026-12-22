import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideTask } from './feature/task.f/task.providers';
import { provideNotification } from './shared/notification.f/notification.providers';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideNotification(),
    provideTask(),
  ],
};
