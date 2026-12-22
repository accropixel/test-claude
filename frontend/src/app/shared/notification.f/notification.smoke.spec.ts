import { TestBed } from '@angular/core/testing';
import { Notification } from './domain/notification';
import { NotificationAbstractService } from './domain/notification.abstract-service';
import { notificationsSchema } from './infrastructure/notification.schema';
import { provideNotification } from './notification.providers';

// Jeu simple : cas nominaux. Les erreurs sont dans infrastructure/notification.schema.spec.ts.
describe('Notification smoke', () => {
  describe('[Read] parse the notifications of a response', () => {
    it('[Response] returns the embedded notifications', () => {
      const result = notificationsSchema.parse({ _embedded: { notifications: [{ code: 'STALE_UPDATE', message: 'conflit' }] } });
      expect(result).toEqual([new Notification('STALE_UPDATE', 'conflit')]);
    });
  });

  describe('[Notify] show a notification', () => {
    it('[Call] logs "[CODE] message" with console.info', () => {
      const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);
      TestBed.configureTestingModule({ providers: [provideNotification()] });
      TestBed.inject(NotificationAbstractService).notify(new Notification('STALE_UPDATE', 'conflit'));
      expect(info).toHaveBeenCalledWith('[STALE_UPDATE] conflit');
      info.mockRestore();
    });
  });
});
