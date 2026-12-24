import type { Pool } from "pg";

const seatIsFreeSql = "(status = 'available' OR (status = 'held' AND hold_expires_at < now()))";

type SeatStatus = "available" | "held" | "booked";

type Seat = {
  id: number;
  rowLabel: string;
  seatNumber: number;
  status: SeatStatus;
};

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
