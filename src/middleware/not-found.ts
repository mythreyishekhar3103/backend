import type { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/errors";

export const notFound = (_req: Request, _res: Response, next: NextFunction) => {
  next(new ApiError(404, "Route not found"));
};
