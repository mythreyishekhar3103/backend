import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { ApiError } from "../utils/errors";

export interface AuthenticatedUser {
  id: string;
  email: string;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthenticatedUser;
    }
  }
}

export const authenticateUser = (req: Request, _res: Response, next: NextFunction) => {
  const authorization = req.headers.authorization;
  const credentials = authorization?.trim().split(/\s+/) ?? [];
  const [scheme, token] = credentials;

  if (credentials.length !== 2 || scheme?.toLowerCase() !== "bearer" || !token) {
    return next(new ApiError(401, "Authorization token required"));
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return next(new ApiError(500, "JWT_SECRET is not configured"));
  }

  try {
    const decoded = jwt.verify(token, secret);
    if (typeof decoded === "string" || !hasAuthClaims(decoded)) {
      return next(new ApiError(401, "Invalid token"));
    }

    req.authUser = { id: decoded.id, email: decoded.email };
    return next();
  } catch {
    return next(new ApiError(401, "Invalid token"));
  }
};

export const getAuthenticatedUser = (req: Request): AuthenticatedUser => {
  if (!req.authUser) {
    throw new ApiError(401, "Authorization token required");
  }
  return req.authUser;
};

const hasAuthClaims = (payload: JwtPayload): payload is JwtPayload & AuthenticatedUser =>
  typeof payload.id === "string" && typeof payload.email === "string";
