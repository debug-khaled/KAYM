---
name: NestJS migration — api-server
description: Key decisions and runtime quirks from migrating artifacts/api-server from Express 5 to NestJS 10. Required to keep the build working correctly.
---

## The build pipeline

**Why:** NestJS is CJS; the workspace uses ESM (`format: "esm"`, `outExtension: .mjs`). esbuild bundles NestJS CJS modules into an ESM bundle, but CJS modules call `require('stream')`, `require('fs')`, etc. internally.

**Fix:** Add a banner to the esbuild config that creates a `require` function using `createRequire(import.meta.url)`. Without this, the bundle throws `Dynamic require of "stream" is not supported` at startup.

```js
banner: {
  js: `import { createRequire } from 'module';\nconst require = createRequire(import.meta.url);\n`,
}
```

**SWC for decorators:** esbuild does not support `emitDecoratorMetadata`. Instead, `@swc/core` is used as an esbuild transform plugin. SWC is configured with `legacyDecorator: true` and `decoratorMetadata: true` to emit runtime type metadata for NestJS DI.

**External NestJS optional peers:** `@nestjs/microservices`, `@nestjs/microservices/microservices-module`, `@nestjs/websockets/socket-module` must be in the esbuild `external` list or the build fails (NestJS lazily requires them but they're not installed).

**`zod/v4` subpath:** This pnpm workspace setup cannot bundle `zod/v4` via esbuild (the subpath is not hoisted). Avoid direct `import` of `zod/v4` in api-server source. Use duck-typing for ZodError checks (`name === 'ZodError'`) instead of `instanceof ZodError`.

**`@nestjs/core` postinstall:** Must be in `onlyBuiltDependencies` in `pnpm-workspace.yaml`. It's just an opencollective notification — safe to allow.

## DI pattern

The Drizzle `db` client is provided via `DRIZZLE_DB` string token in `DatabaseModule` (global). Services inject it with `@Inject(DRIZZLE_DB)`. Type: `typeof db` imported from `@workspace/db` via `database/drizzle.types.ts`.

## Module structure

```
src/
  main.ts                   bootstrap + Helmet + CORS + global prefix /api
  app.module.ts             root — ConfigModule, ThrottlerModule + all feature modules
  config/configuration.ts   env var factory
  database/                 global DatabaseModule + DRIZZLE_DB token
  common/
    filters/                AllExceptionsFilter — JSON errors, no stack in prod
    interceptors/           LoggingInterceptor — request/response timing
    pipes/                  ZodValidationPipe — wraps any ZodSchema
  health/                   GET /api/healthz (SkipThrottle)
  categories/               GET /api/categories
  stores/                   GET /api/stores
  products/                 GET /api/products/search|trending|:id + SummaryController → GET /api/summary
  compare/                  POST /api/compare
  builds/                   GET /api/builds
  deals/                    GET /api/deals
  ai/                       POST /api/ai/query (10 req/min throttle via @Throttle override)
    prompts/hardware-analyst.prompt.ts  — all prompt logic isolated here
```

## N+1 fixes

All enrichment queries batch-fetch via `inArray` instead of one query per product:
- `products.service.ts` — 2 queries (products + all their listings) instead of N+1
- `compare.service.ts` — 2 parallel queries
- `builds.service.ts` — 4 queries total (builds, components, products, listings) instead of 1 + N*3
- `deals.service.ts` — 2 parallel queries

## DB indexes added (via SQL, not Drizzle schema)

7 indexes added directly via `CREATE INDEX IF NOT EXISTS`:
- `store_listings(product_id)`, `(store_country)`, `(store_region)`, `(store_id)`
- `products(category_slug)`
- `build_components(build_id)`
- `deals(product_id)`

Note: indexes exist in the DB but are NOT reflected in Drizzle schema files. If the DB is dropped/recreated, the seed + migration scripts won't recreate them — they'd need to be added to Drizzle schema with `.index()` calls.

## Security

- `helmet()` in main.ts
- `app.enableCors({ origin: CORS_ORIGIN env var, default '*' })`
- `ThrottlerModule` global guard: 60 req/min default, 10 req/min on `/ai/query`
- Express `trust proxy: 1` so real client IP is used for rate limiting behind a reverse proxy

## How to apply

Any future changes to the api-server must:
1. Use the SWC transform in build.mjs (do not remove `decoratorMetadata: true`)
2. Keep the `createRequire` banner
3. Keep `@nestjs/microservices` etc. in the external list
4. NOT import from `zod/v4` directly — use `zod` main export or duck-type ZodError
