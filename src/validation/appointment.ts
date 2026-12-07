import { z } from "zod";
import { APPOINTMENT_TIME_SLOTS } from "../config/appointment";

export function isRealDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(0);
  parsed.setUTCFullYear(year, month - 1, day);
  parsed.setUTCHours(0, 0, 0, 0);
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export function isAllowedSlot(value: string): boolean {
  return APPOINTMENT_TIME_SLOTS.some((slot) => slot === value);
}

export function isFutureDateTime(date: string, timeSlot: string, now = new Date()): boolean {
  const today = [
    now.getFullYear().toString().padStart(4, "0"),
    (now.getMonth() + 1).toString().padStart(2, "0"),
    now.getDate().toString().padStart(2, "0"),
  ].join("-");
  const currentTime = `${now.getHours().toString().padStart(2, "0")}:${now
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;

  return date > today || (date === today && timeSlot > currentTime);
}

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format")
  .refine(isRealDate, "Date must be a real calendar date");

const timeSlotSchema = z.enum(APPOINTMENT_TIME_SLOTS, {
  error: "Time must be one of the available appointment slots",
});

export const createAppointmentSchema = z
  .object({
    date: dateSchema,
    timeSlot: timeSlotSchema,
    title: z.string().trim().optional(),
    notes: z.string().trim().optional(),
  })
  .superRefine((appointment, context) => {
    if (
      isRealDate(appointment.date) &&
      isAllowedSlot(appointment.timeSlot) &&
      !isFutureDateTime(appointment.date, appointment.timeSlot)
    ) {
      context.addIssue({
        code: "custom",
        path: ["date"],
        message: "Appointment date and time must be in the future",
      });
    }
  });

export const updateAppointmentSchema = z
  .object({
    date: dateSchema.optional(),
    timeSlot: timeSlotSchema.optional(),
    title: z.string().trim().optional(),
    notes: z.string().trim().optional(),
  })
  .refine((appointment) => Object.keys(appointment).length > 0, {
    message: "Provide at least one field to update",
  })
  .superRefine((appointment, context) => {
    if (
      appointment.date &&
      appointment.timeSlot &&
      isRealDate(appointment.date) &&
      isAllowedSlot(appointment.timeSlot) &&
      !isFutureDateTime(appointment.date, appointment.timeSlot)
    ) {
      context.addIssue({
        code: "custom",
        path: ["date"],
        message: "Appointment date and time must be in the future",
      });
    }
  });

export const availableDateSchema = z.object({ date: dateSchema });

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
export type UpdateAppointmentInput = z.infer<typeof updateAppointmentSchema>;
