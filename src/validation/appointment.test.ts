import { describe, expect, test } from "bun:test";
import {
  createAppointmentSchema,
  isFutureDateTime,
  isRealDate,
} from "./appointment";

describe("appointment date and time validation", () => {
  test("accepts real calendar dates and rejects impossible dates", () => {
    expect(isRealDate("2032-02-29")).toBe(true);
    expect(isRealDate("2031-02-29")).toBe(false);
    expect(isRealDate("2031-13-01")).toBe(false);
  });

  test("compares appointment slots against local current date and time", () => {
    const now = new Date(2030, 0, 1, 10, 30);
    expect(isFutureDateTime("2030-01-01", "11:00", now)).toBe(true);
    expect(isFutureDateTime("2030-01-01", "10:00", now)).toBe(false);
    expect(isFutureDateTime("2029-12-31", "17:00", now)).toBe(false);
  });

  test("requires an allowed time slot when creating an appointment", () => {
    expect(
      createAppointmentSchema.safeParse({ date: "2032-02-29", timeSlot: "09:00" }).success,
    ).toBe(true);
    expect(
      createAppointmentSchema.safeParse({ date: "2032-02-29", timeSlot: "09:30" }).success,
    ).toBe(false);
  });
});
