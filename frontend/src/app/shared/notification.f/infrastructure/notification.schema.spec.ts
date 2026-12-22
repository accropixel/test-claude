import { Notification } from '../domain/notification';
import { notificationsSchema } from './notification.schema';

describe('Notification schemas', () => {
  describe('[Read] parse the notifications of a response', () => {
    describe('[Response]', () => {
      it('returns no notification when _embedded is absent', () => {
        expect(notificationsSchema.parse({ title: 'x' })).toEqual([]);
      });

      it('returns every notification in order', () => {
        const result = notificationsSchema.parse({
          _embedded: { notifications: [{ code: 'A', message: 'a' }, { code: 'B', message: 'b' }] },
        });
        expect(result).toEqual([new Notification('A', 'a'), new Notification('B', 'b')]);
      });
    });

    describe('[Error]', () => {
      it.each([
        { cause: 'a code is missing', body: { _embedded: { notifications: [{ message: 'a' }] } } },
        { cause: 'a message is not a string', body: { _embedded: { notifications: [{ code: 'A', message: 1 }] } } },
        { cause: 'notifications is not a list', body: { _embedded: { notifications: {} } } },
      ])('error when $cause', ({ body }) => {
        expect(notificationsSchema.safeParse(body).success).toBe(false);
      });
    });
  });
});
