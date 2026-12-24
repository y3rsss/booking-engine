import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Pool } from "pg";

export async function resetDatabase(pool: Pool): Promise<void> {
  const sqlFolder = path.join(import.meta.dirname, "..", "db");
  const schemaPath = path.join(sqlFolder, "schema.sql");
  const seedPath = path.join(sqlFolder, "seed.sql");
  const schemaSql = await readFile(schemaPath, "utf8");
  const seedSql = await readFile(seedPath, "utf8");
  await pool.query(schemaSql);
  await pool.query(seedSql);
}
