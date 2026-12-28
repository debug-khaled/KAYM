import { Injectable, Inject } from '@nestjs/common';
import { storesTable } from '@workspace/db';
import { eq } from 'drizzle-orm';
import type { z } from 'zod';
import type { ListStoresQueryParams } from '@workspace/api-zod';
import { DRIZZLE_DB } from '../database/database.constants.js';
import type { DrizzleDb } from '../database/drizzle.types.js';

type ListStoresQuery = z.infer<typeof ListStoresQueryParams>;

@Injectable()
export class StoresService {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  async findAll(params: ListStoresQuery): Promise<(typeof storesTable.$inferSelect)[]> {
    if (params.region) {
      return this.db.select().from(storesTable).where(eq(storesTable.region, params.region));
    }
    return this.db.select().from(storesTable);
  }
}
