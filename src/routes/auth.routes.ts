import { Router } from "express";
import { login, profile, signup } from "../controllers/auth.controller";
import { authenticateUser } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { loginSchema, signupSchema } from "../validation/auth";

const router = Router();

router.post("/signup", validateBody(signupSchema), signup);
router.post("/login", validateBody(loginSchema), login);
router.get("/profile", authenticateUser, profile);

export default router;
