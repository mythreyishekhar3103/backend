import type { Request, Response } from "express";
import Appointment from "../models/appointment.model";
import { APPOINTMENT_TIME_SLOTS } from "../config/appointment";
import { getAuthenticatedUser } from "../middleware/auth";
import { ApiError, isDuplicateKeyError } from "../utils/errors";
import {
  isFutureDateTime,
  type CreateAppointmentInput,
  type UpdateAppointmentInput,
} from "../validation/appointment";

export const availableSlots = async (req: Request, res: Response) => {
  const date = req.query.date;
  if (typeof date !== "string") {
    throw new ApiError(400, "A valid date query parameter is required");
  }

  const booked = await Appointment.find({
    date,
    status: { $ne: "Cancelled" },
  })
    .select("timeSlot -_id")
    .lean();
  const bookedSlots = new Set(booked.map((appointment) => appointment.timeSlot));
  const now = new Date();
  const today = [
    now.getFullYear().toString().padStart(4, "0"),
    (now.getMonth() + 1).toString().padStart(2, "0"),
    now.getDate().toString().padStart(2, "0"),
  ].join("-");
  const currentTime = `${now.getHours().toString().padStart(2, "0")}:${now
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;

  const slots = APPOINTMENT_TIME_SLOTS.filter(
    (slot) =>
      !bookedSlots.has(slot) &&
      (date !== today || slot > currentTime),
  );

  return res.status(200).json({ date, slots });
};

export const createAppointment = async (
  req: Request<Record<string, never>, unknown, CreateAppointmentInput>,
  res: Response,
) => {
  const authenticatedUser = getAuthenticatedUser(req);

  try {
    const appointment = await Appointment.create({
      ...req.body,
      user: authenticatedUser.id,
    });
    return res.status(201).json({ message: "Appointment booked", appointment });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new ApiError(409, "Slot already booked");
    }
    throw error;
  }
};

export const listAppointments = async (req: Request, res: Response) => {
  const authenticatedUser = getAuthenticatedUser(req);
  const appointments = await Appointment.find({ user: authenticatedUser.id }).sort({
    date: 1,
    timeSlot: 1,
  });
  return res.status(200).json({ appointments });
};

export const getAppointment = async (req: Request, res: Response) => {
  const authenticatedUser = getAuthenticatedUser(req);
  const appointment = await Appointment.findOne({
    _id: req.params.id,
    user: authenticatedUser.id,
  });

  if (!appointment) {
    throw new ApiError(404, "Appointment not found");
  }
  return res.status(200).json({ appointment });
};

export const updateAppointment = async (
  req: Request<Record<string, never>, unknown, UpdateAppointmentInput>,
  res: Response,
) => {
  const authenticatedUser = getAuthenticatedUser(req);
  const appointment = await Appointment.findOne({
    _id: req.params.id,
    user: authenticatedUser.id,
  });

  if (!appointment) {
    throw new ApiError(404, "Appointment not found");
  }
  if (appointment.status === "Cancelled" || appointment.status === "Completed") {
    throw new ApiError(400, `Cannot update a ${appointment.status.toLowerCase()} appointment`);
  }

  const nextDate = req.body.date ?? appointment.date;
  const nextTimeSlot = req.body.timeSlot ?? appointment.timeSlot;
  const dateOrTimeChanged = req.body.date !== undefined || req.body.timeSlot !== undefined;
  if (dateOrTimeChanged && !isFutureDateTime(nextDate, nextTimeSlot)) {
    throw new ApiError(400, "Appointment date and time must be in the future");
  }

  if (req.body.date !== undefined) appointment.date = req.body.date;
  if (req.body.timeSlot !== undefined) appointment.timeSlot = req.body.timeSlot;
  if (req.body.title !== undefined) appointment.title = req.body.title;
  if (req.body.notes !== undefined) appointment.notes = req.body.notes;

  try {
    await appointment.save();
    return res.status(200).json({ message: "Appointment updated", appointment });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new ApiError(409, "Slot already booked");
    }
    throw error;
  }
};

export const cancelAppointment = async (req: Request, res: Response) => {
  const authenticatedUser = getAuthenticatedUser(req);
  const appointment = await Appointment.findOne({
    _id: req.params.id,
    user: authenticatedUser.id,
  });

  if (!appointment) {
    throw new ApiError(404, "Appointment not found");
  }
  if (appointment.status === "Cancelled" || appointment.status === "Completed") {
    throw new ApiError(400, `Cannot cancel a ${appointment.status.toLowerCase()} appointment`);
  }

  appointment.status = "Cancelled";
  await appointment.save();
  return res.status(200).json({ message: "Appointment cancelled", appointment });
};
