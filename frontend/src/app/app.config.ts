import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { NotificationAbstractService } from './domain/shared/notification.abstract-service';
import { TaskAbstractGateway } from './domain/task/gateway/task.abstract-gateway';
import { NotificationService } from './infrastructure/shared/notification.service';
import { TaskGateway } from './infrastructure/task/task.gateway';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    { provide: NotificationAbstractService, useClass: NotificationService },
    { provide: TaskAbstractGateway, useClass: TaskGateway },
  ],
};
