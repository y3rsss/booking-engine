import { pool } from "../src/db.ts";
import { resetDatabase } from "../src/reset-database.ts";

const mode = process.argv[2];

if (mode !== "naive" && mode !== "fixed") {
  throw new Error("Pass naive or fixed, like: npm run race -- naive");
}

const holdPath = mode === "naive" ? "hold-naive" : "hold";

const portText = process.env.PORT;

if (!portText) {
  throw new Error("PORT is not set");
}

await resetDatabase(pool);

const seatResult = await pool.query<{ id: number }>(
  "SELECT id FROM seats WHERE event_id = $1 AND row_label = $2 AND seat_number = $3",
  [1, "A", 1],
);

const seatId = seatResult.rows[0].id;

const userIds: string[] = [];

for (let userNumber = 1; userNumber <= 200; userNumber++) {
  userIds.push(`user-${userNumber}`);
}

const responses = await Promise.all(
  userIds.map((userId) =>
    fetch(`http://localhost:${portText}/events/1/seats/${seatId}/${holdPath}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    }),
  ),
);

const countByStatus: Record<number, number> = {};

for (const response of responses) {
  countByStatus[response.status] = (countByStatus[response.status] ?? 0) + 1;
}

console.log("Responses by status:", countByStatus);

const holdResult = await pool.query<{ holdCount: number }>(
  'SELECT count(*)::int AS "holdCount" FROM holds WHERE seat_id = $1',
  [seatId],
);

console.log("Holds in the database:", holdResult.rows[0].holdCount);

await pool.end();
