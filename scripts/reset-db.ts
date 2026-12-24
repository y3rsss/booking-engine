import { pool } from "../src/db.ts";
import { resetDatabase } from "../src/reset-database.ts";

await resetDatabase(pool);
console.log("database reset");
await pool.end();
