import type { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { ApiError } from "../utils/errors";

export const validateObjectId = (req: Request, _res: Response, next: NextFunction) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new ApiError(400, "Invalid appointment ID"));
  }
  return next();
};
