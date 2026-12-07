import mongoose, { type Document, type Types } from "mongoose";
import { APPOINTMENT_TIME_SLOTS } from "../config/appointment";

export const APPOINTMENT_STATUSES = [
  "Pending",
  "Confirmed",
  "Cancelled",
  "Completed",
] as const;

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export interface IAppointment extends Document {
  user: Types.ObjectId;
  date: string;
  timeSlot: (typeof APPOINTMENT_TIME_SLOTS)[number];
  title?: string;
  notes?: string;
  status: AppointmentStatus;
  createdAt: Date;
  updatedAt: Date;
}

const appointmentSchema = new mongoose.Schema<IAppointment>(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: String, required: true },
    timeSlot: { type: String, enum: APPOINTMENT_TIME_SLOTS, required: true },
    title: { type: String, trim: true },
    notes: { type: String, trim: true },
    status: {
      type: String,
      enum: APPOINTMENT_STATUSES,
      default: "Pending",
      required: true,
    },
  },
  { timestamps: true },
);

appointmentSchema.index(
  { date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ["Pending", "Confirmed", "Completed"] },
    },
  },
);

const Appointment = mongoose.model<IAppointment>("Appointment", appointmentSchema);

export default Appointment;
