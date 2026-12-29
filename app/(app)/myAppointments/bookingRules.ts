import { z } from "zod";

/** Customers can cancel or reschedule a confirmed booking until this long before it starts. */
export const CHANGE_NOTICE_HOURS = 24;
export const CANCEL_REASON_MAX_LENGTH = 200;

export const CancelSchema = z.object({
  appointmentId: z.uuid(),
  reason: z
    .string()
    .trim()
    .max(CANCEL_REASON_MAX_LENGTH)
    .nullish()
    .transform((text) => text || null),
});

/** Confirmed bookings starting before this moment are too close for the customer to change. */
export const changeCutoff = () => new Date(Date.now() + CHANGE_NOTICE_HOURS * 60 * 60 * 1000);

/** Who cancelled a booking and why. Bookings cancelled before this was saved have none. */
export type Cancellation = {
  by: "customer" | "provider" | "system";
  reason: string | null;
};
