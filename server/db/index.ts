import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

let database: ReturnType<typeof drizzle> | undefined;

export function getDb() {
  if (!database) {
    if (!process.env.DATABASE_URL)
      throw new Error("Database is not configured.");
    const client = postgres(process.env.DATABASE_URL, {
      prepare: false,
      max: 3,
      connect_timeout: 10,
    });
    database = drizzle({ client });
  }
  return database;
}
