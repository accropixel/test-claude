import { INestApplication } from '@nestjs/common';
import { ApiExceptionFilter } from './presentation/api-exception.filter';

export function configure(app: INestApplication): void {
  app.enableCors({ origin: 'http://localhost:4200', methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] });
  app.useGlobalFilters(new ApiExceptionFilter());
}
