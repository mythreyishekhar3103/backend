import bcrypt from "bcrypt";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.model";
import { getAuthenticatedUser } from "../middleware/auth";
import { ApiError, isDuplicateKeyError } from "../utils/errors";
import type { LoginInput, SignupInput } from "../validation/auth";

const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new ApiError(500, "JWT_SECRET is not configured");
  }
  return secret;
};

export const signup = async (
  req: Request<Record<string, never>, unknown, SignupInput>,
  res: Response,
) => {
  const { name, email, password, phone } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const user = await User.create({ name, email, password: hashedPassword, phone });
    return res.status(201).json({
      message: "Signup successful",
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone },
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new ApiError(409, "Email already registered");
    }
    throw error;
  }
};

export const login = async (
  req: Request<Record<string, never>, unknown, LoginInput>,
  res: Response,
) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  const token = jwt.sign(
    { id: user.id, email: user.email },
    getJwtSecret(),
    { expiresIn: "1d" },
  );

  return res.status(200).json({
    message: "Login successful",
    token,
    user: { id: user.id, name: user.name, email: user.email, phone: user.phone },
  });
};

export const profile = async (req: Request, res: Response) => {
  const authenticatedUser = getAuthenticatedUser(req);
  const user = await User.findById(authenticatedUser.id).select("-password");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return res.status(200).json({ user });
};
