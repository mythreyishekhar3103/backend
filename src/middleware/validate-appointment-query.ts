import type { NextFunction, Request, Response } from "express";
import { availableDateSchema } from "../validation/appointment";
import { ApiError } from "../utils/errors";

export const validateAvailableDate = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const result = availableDateSchema.safeParse(req.query);
  if (!result.success) {
    return next(
      new ApiError(
        400,
        "Validation failed",
        result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      ),
    );
  }
  return next();
};
