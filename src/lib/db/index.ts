import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

declare global {
  // eslint-disable-next-line no-var
  var __db: ReturnType<typeof drizzle> | undefined;
}

function createDb() {
  const connectionString = process.env.DATABASE_URL ?? "postgresql://localhost/placeholder";
  const client = postgres(connectionString, {
    max: 1,        // Use 1 connection with pgbouncer
    prepare: false, // Disable prepared statements for pgbouncer
    connect_timeout: 10, // Fail fast if DB unreachable
    idle_timeout: 20,
  });
  return drizzle(client, { schema });
}

// Reuse connection in development to avoid exhausting connections
export const db = globalThis.__db ?? createDb();

if (process.env.NODE_ENV !== "production") {
  globalThis.__db = db;
}
