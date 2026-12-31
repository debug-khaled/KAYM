import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard } from '@nestjs/throttler';
import configuration from './config/configuration.js';
import { DatabaseModule } from './database/database.module.js';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor.js';
import { HealthModule } from './health/health.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { StoresModule } from './stores/stores.module.js';
import { ProductsModule } from './products/products.module.js';
import { CompareModule } from './compare/compare.module.js';
import { BuildsModule } from './builds/builds.module.js';
import { DealsModule } from './deals/deals.module.js';
import { AiModule } from './ai/ai.module.js';
import { AuthModule } from "./auth/auth.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      ignoreEnvFile: true, // loaded via process.loadEnvFile() in main.ts
    }),
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60_000,
        limit: 60,
      },
    ]),
    DatabaseModule,
    HealthModule,
    CategoriesModule,
    StoresModule,
    ProductsModule,
    CompareModule,
    BuildsModule,
    DealsModule,
    AiModule,
    AuthModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
  ],
})
export class AppModule {}
