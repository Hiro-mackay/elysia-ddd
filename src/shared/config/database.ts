import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

export function createDatabase(url: string) {
  const client = postgres(url);
  const db = drizzle(client);
  return { db, client };
}

export type Database = ReturnType<typeof createDatabase>["db"];
