import type { NextFunction, Request, Response } from "express";
import * as z from "zod";

export function notFoundHandler(request: Request, response: Response): void {
  response.status(404).json({ error: "Not found" });
}

export function errorHandler(error: unknown, request: Request, response: Response, next: NextFunction): void {
  if (response.headersSent) {
    next(error);
    return;
  }
  if (error instanceof z.ZodError) {
    response.status(400).json({ error: "Invalid request", issues: error.issues });
    return;
  }
  if (error instanceof Error && "status" in error && typeof error.status === "number" && error.status < 500) {
    response.status(error.status).json({ error: error.message });
    return;
  }
  console.error(error);
  response.status(500).json({ error: "Internal server error" });
}
