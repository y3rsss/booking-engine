import express from "express";
import { seatRouter } from "./seats/seat-routes.ts";
import { errorHandler, notFoundHandler } from "./error-handlers.ts";

export const app = express();

app.use(express.json());
app.use(seatRouter);
app.use(notFoundHandler);
app.use(errorHandler);
