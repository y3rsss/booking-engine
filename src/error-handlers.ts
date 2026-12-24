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
  console.error(error);
  response.status(500).json({ error: "Internal server error" });
}
