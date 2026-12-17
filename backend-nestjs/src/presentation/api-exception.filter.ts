import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { TaskNotFoundException } from '../application/task-not-found.exception';
import { InvalidTaskException } from '../domain/invalid-task.exception';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const { status, message } = describe(error);
    response.status(status).json({ message });
  }
}

function describe(error: unknown): { status: number; message: string } {
  if (error instanceof TaskNotFoundException) return { status: HttpStatus.NOT_FOUND, message: error.message };
  if (error instanceof InvalidTaskException) return { status: HttpStatus.BAD_REQUEST, message: error.message };
  if (error instanceof HttpException) return { status: error.getStatus(), message: error.message };
  return { status: HttpStatus.INTERNAL_SERVER_ERROR, message: 'Erreur interne' };
}
