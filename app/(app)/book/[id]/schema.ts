import { z } from "zod";

export const BookingSchema = z.object({
  providerId: z.uuid("Provider is required"),
  startAt: z.iso.datetime("Start time is required"),
  serviceId: z.uuid().optional(),
});

export const ReschedulingSchema = z.object({
  appointmentId: z.uuid("Appointment is required"),
  startAt: z.iso.datetime("Start time is required"),
});

