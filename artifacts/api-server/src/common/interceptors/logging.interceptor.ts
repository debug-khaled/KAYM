import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import type { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import type { Request, Response } from 'express';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<Request>();
    const { method } = req;
    const safePath = req.url.split('?')[0];
    const start = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const res = context.switchToHttp().getResponse<Response>();
          const ms = Date.now() - start;
          this.logger.log(`${method} ${safePath} ${res.statusCode} +${ms}ms`);
        },
        error: (err: unknown) => {
          const ms = Date.now() - start;
          const code = err instanceof Error ? (err as NodeJS.ErrnoException).code ?? 'ERR' : 'ERR';
          this.logger.warn(`${method} ${safePath} ${code} +${ms}ms`);
        },
      }),
    );
  }
}
