import { Notification } from './notification';

export abstract class NotificationAbstractService {
  abstract notify(notification: Notification): void;
}
