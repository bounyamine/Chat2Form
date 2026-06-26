import { neonConfig, Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";

import * as schema from "./schema";
import { normalizeDatabaseUrl } from "./url";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

neonConfig.webSocketConstructor = ws;

const pool = new Pool({
  connectionString: normalizeDatabaseUrl(connectionString),
  max: 6,
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 15_000,
});

export const db = drizzle(pool, { schema });
