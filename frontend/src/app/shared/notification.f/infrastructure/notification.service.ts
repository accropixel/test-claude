import { Injectable } from '@angular/core';
import { Notification } from '../domain/notification';
import { NotificationAbstractService } from '../domain/notification.abstract-service';

@Injectable()
export class NotificationService extends NotificationAbstractService {
  notify(notification: Notification): void {
    console.info(`[${notification.code}] ${notification.message}`);
  }
}
