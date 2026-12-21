import { Injectable } from '@angular/core';
import { Notification } from '../../domain/shared/notification';
import { NotificationAbstractService } from '../../domain/shared/notification.abstract-service';

@Injectable()
export class NotificationService extends NotificationAbstractService {
  notify(notification: Notification): void {
    console.info(`[${notification.code}] ${notification.message}`);
  }
}
