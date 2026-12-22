import { Provider } from '@angular/core';
import { NotificationAbstractService } from './domain/notification.abstract-service';
import { NotificationService } from './infrastructure/notification.service';

export const provideNotification = (): Provider[] => [
  { provide: NotificationAbstractService, useClass: NotificationService },
];
