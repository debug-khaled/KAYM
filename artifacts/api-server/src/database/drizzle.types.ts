import type { db } from '@workspace/db';

/** Type of the Drizzle database client — use with @Inject(DRIZZLE_DB) */
export type DrizzleDb = typeof db;
