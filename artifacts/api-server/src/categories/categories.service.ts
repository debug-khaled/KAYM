import { Injectable, Inject } from '@nestjs/common';
import { categoriesTable } from '@workspace/db';
import { DRIZZLE_DB } from '../database/database.constants.js';
import type { DrizzleDb } from '../database/drizzle.types.js';

@Injectable()
export class CategoriesService {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  async findAll(): Promise<(typeof categoriesTable.$inferSelect)[]> {
    return this.db.select().from(categoriesTable).orderBy(categoriesTable.name);
  }
}
