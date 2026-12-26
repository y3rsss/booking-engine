import { Router } from "express";
import * as z from "zod";
import { pool } from "../db.ts";
import { getSeatMap, holdSeatNaive } from "./seat-repository.ts";

export const seatRouter = Router();

const databaseIdSchema = z.coerce.number().int().min(1).max(2147483647);

const eventParamsSchema = z.object({ eventId: databaseIdSchema });

const seatParamsSchema = z.object({ eventId: databaseIdSchema, seatId: databaseIdSchema });

const holdBodySchema = z.object({ userId: z.string().min(1).max(100) });

seatRouter.get("/events/:eventId/seats", async (request, response) => {
  const { eventId } = eventParamsSchema.parse(request.params);
  const seats = await getSeatMap(pool, eventId);

  if (seats === null) {
    response.status(404).json({ error: "Event not found" });
    return;
  }

  response.json(seats);
});

seatRouter.post("/events/:eventId/seats/:seatId/hold-naive", async (request, response) => {
  const { eventId, seatId } = seatParamsSchema.parse(request.params);
  const { userId } = holdBodySchema.parse(request.body);
  const result = await holdSeatNaive(pool, eventId, seatId, userId);

  if (result.outcome === "seat-not-found") {
    response.status(404).json({ error: "Seat not found" });
    return;
  }

  if (result.outcome === "seat-not-available") {
    response.status(409).json({ error: "Seat is not available" });
    return;
  }

  response.status(201).json(result.hold);
});
