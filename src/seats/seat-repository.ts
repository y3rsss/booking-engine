import type { Pool } from "pg";

const seatIsFreeSql = "(status = 'available' OR (status = 'held' AND hold_expires_at < now()))";
const holdMinutes = 10;

type SeatStatus = "available" | "held" | "booked";

type Seat = {
  id: number;
  rowLabel: string;
  seatNumber: number;
  status: SeatStatus;
};

type Hold = {
  seatId: number;
  userId: string;
  holdExpiresAt: Date;
};

type HoldResult =
  { outcome: "held"; hold: Hold } | { outcome: "seat-not-found" } | { outcome: "seat-not-available" };

export async function getSeatMap(pool: Pool, eventId: number): Promise<Seat[] | null> {
  const event = await pool.query("SELECT 1 FROM events WHERE id = $1", [eventId]);

  if (event.rows.length === 0) {
    return null;
  }

  const seats = await pool.query<Seat>(
    `SELECT id, row_label as "rowLabel", seat_number AS "seatNumber",
    CASE WHEN ${seatIsFreeSql} THEN 'available' ELSE status END AS status
    FROM seats
    WHERE event_id = $1
    ORDER BY row_label, seat_number`,
    [eventId],
  );

  return seats.rows;
}

export async function holdSeatNaive(
  pool: Pool,
  eventId: number,
  seatId: number,
  userId: string,
): Promise<HoldResult> {
  const found = await pool.query<{ isFree: boolean }>(
    `SELECT ${seatIsFreeSql} AS "isFree" FROM seats WHERE id = $1 AND event_id = $2`,
    [seatId, eventId],
  );

  if (found.rows.length === 0) {
    return { outcome: "seat-not-found" };
  }

  if (!found.rows[0].isFree) {
    return { outcome: "seat-not-available" };
  }

  const updated = await pool.query<{ holdExpiresAt: Date }>(
    `UPDATE seats
    SET status = 'held', held_by = $1,
    hold_expires_at = now() + make_interval(mins => $2)
    WHERE id = $3
    RETURNING hold_expires_at AS "holdExpiresAt"`,
    [userId, holdMinutes, seatId],
  );

  await pool.query("INSERT INTO holds (seat_id, user_id) VALUES ($1, $2)", [seatId, userId]);

  return {
    outcome: "held",
    hold: { seatId, userId, holdExpiresAt: updated.rows[0].holdExpiresAt },
  };
}
