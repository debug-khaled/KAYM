import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

/** Duck-type check for Zod validation errors without importing zod/v4 */
function isZodError(err: unknown): err is { name: string; issues: { path: (string | number)[]; message: string }[] } {
  return (
    typeof err === 'object' &&
    err !== null &&
    (err as { name?: string }).name === 'ZodError' &&
    Array.isArray((err as { issues?: unknown }).issues)
  );
}

interface ErrorResponseBody {
  statusCode: number;
  message: string;
  timestamp: string;
  path: string;
  details?: string;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(private readonly nodeEnv: string) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let details: string | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const body = res as Record<string, unknown>;
        message =
          typeof body['message'] === 'string'
            ? body['message']
            : Array.isArray(body['message'])
              ? (body['message'] as string[]).join('; ')
              : message;
      }
    } else if (isZodError(exception)) {
      status = HttpStatus.BAD_REQUEST;
      const zodEx = exception as { issues: { path: (string | number)[]; message: string }[] };
      message = zodEx.issues
        .map((i) => (i.path.length ? `${i.path.join('.')}: ${i.message}` : i.message))
        .join('; ');
    } else if (exception instanceof Error) {
      this.logger.error(exception.message, exception.stack);
      if (this.nodeEnv !== 'production') {
        details = exception.message;
      }
    } else {
      this.logger.error('Unknown exception', String(exception));
    }

    const body: ErrorResponseBody = {
      statusCode: status,
      message,
      timestamp: new Date().toISOString(),
      path: request.url.split('?')[0],
    };
    if (details !== undefined) body.details = details;

    response.status(status).json(body);
  }
}
