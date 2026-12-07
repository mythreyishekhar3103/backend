import { Router } from "express";
import {
  availableSlots,
  cancelAppointment,
  createAppointment,
  getAppointment,
  listAppointments,
  updateAppointment,
} from "../controllers/appointment.controller";
import { authenticateUser } from "../middleware/auth";
import { validateObjectId } from "../middleware/validate-object-id";
import { validateAvailableDate } from "../middleware/validate-appointment-query";
import { validateBody } from "../middleware/validate";
import {
  createAppointmentSchema,
  updateAppointmentSchema,
} from "../validation/appointment";

const router = Router();

router.use(authenticateUser);
router.get("/available-slots", validateAvailableDate, availableSlots);
router.get("/", listAppointments);
router.post("/", validateBody(createAppointmentSchema), createAppointment);
router.get("/:id", validateObjectId, getAppointment);
router.put("/:id", validateObjectId, validateBody(updateAppointmentSchema), updateAppointment);
router.patch("/:id/cancel", validateObjectId, cancelAppointment);

export default router;
