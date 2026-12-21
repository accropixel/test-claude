import { z } from 'zod';
import { Notification } from '../../domain/shared/notification';

export const notificationSchema = z
  .object({ code: z.string(), message: z.string() })
  .transform(({ code, message }) => new Notification(code, message));

// Les notifications sont embarquées dans la réponse HAL : `_embedded.notifications`.
export const notificationsSchema = z
  .object({ _embedded: z.object({ notifications: z.array(notificationSchema) }).optional() })
  .transform((resource) => resource._embedded?.notifications ?? []);
