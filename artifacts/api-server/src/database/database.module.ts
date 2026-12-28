import { Global, Module } from '@nestjs/common';
import { db } from '@workspace/db';
import { DRIZZLE_DB } from './database.constants.js';

@Global()
@Module({
  providers: [
    {
      provide: DRIZZLE_DB,
      useValue: db,
    },
  ],
  exports: [DRIZZLE_DB],
})
export class DatabaseModule {}
