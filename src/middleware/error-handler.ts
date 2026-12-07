import type { ErrorRequestHandler } from "express";
import { ApiError } from "../utils/errors";

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (error instanceof ApiError) {
    return res.status(error.statusCode).json({
      message: error.message,
      ...(error.errors ? { errors: error.errors } : {}),
    });
  }

  console.error("Unhandled request error");
  return res.status(500).json({ message: "Internal server error" });
};
