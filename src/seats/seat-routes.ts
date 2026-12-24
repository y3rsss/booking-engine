import { Router } from "express";
import * as z from "zod";
import { pool } from "../db.ts";
import { getSeatMap } from "./seat-repository.ts";

export const seatRouter = Router();

const eventParamsSchema = z.object({
  eventId: z.coerce.number().int().min(1).max(2147483647),
});

seatRouter.get("/events/:eventId/seats", async (request, response) => {
  const { eventId } = eventParamsSchema.parse(request.params);
  const seats = await getSeatMap(pool, eventId);

  if (seats === null) {
    response.status(404).json({ error: "Event not found" });
    return;
  }

  response.json(seats);
});
