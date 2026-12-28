try { process.loadEnvFile('../../.env'); } catch { try { process.loadEnvFile(); } catch {} }
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 8080);
  const nodeEnv = configService.get<string>('NODE_ENV', 'development');
  const corsOrigin = configService.get<string>('CORS_ORIGIN', '*');

  // ── Security ──────────────────────────────────────────────────────────────
  app.use(helmet());
  app.enableCors({
    origin: corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Respect real client IP when behind a reverse proxy
  app.getHttpAdapter().getInstance().set('trust proxy', 1);

  // ── Global configuration ─────────────────────────────────────────────────
  app.setGlobalPrefix('api');
  app.useGlobalFilters(new AllExceptionsFilter(nodeEnv));

  await app.listen(port);
  new Logger('Bootstrap').log(`🚀 Server ready on port ${port} [${nodeEnv}]`);
}

bootstrap();