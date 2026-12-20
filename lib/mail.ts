// Every email the app sends goes through here, called directly from server code.
// They used to be public API routes, which let anyone send mail to any address with our Resend key.
import type { ComponentProps, ReactElement } from "react";
import { Resend } from "resend";
import Welcome from "@/app/emails/Welcome";
import AppointmentBooked from "@/app/emails/NotificationBooking";
import AppointmentConfirmed from "@/app/emails/NotificationConfirmed";
import AppointmentRescheduled from "@/app/emails/NotificationReschedule";
import AppointmentAutoCancelled from "@/app/emails/AppointmentAutoCancelled";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = "onboarding@resend.dev";

/** Best effort: a failed email is logged and never fails the action that sent it. */
async function send(to: string, subject: string, react: ReactElement) {
  try {
    const { error } = await resend.emails.send({ from: FROM, to, subject, react });
    if (error) console.error(`Email "${subject}" failed`, error);
  } catch (error) {
    console.error(`Email "${subject}" threw`, error);
  }
}

export function sendWelcomeEmail(to: string, props: ComponentProps<typeof Welcome>) {
  return send(to, "Welcome to AppointMe!", Welcome(props));
}

export function sendBookingReceivedEmail(
  to: string,
  props: ComponentProps<typeof AppointmentBooked>
) {
  return send(to, "Booking received | AppointMe", AppointmentBooked(props));
}

export function sendConfirmedEmail(
  to: string,
  props: ComponentProps<typeof AppointmentConfirmed>
) {
  return send(to, "Booking confirmed | AppointMe", AppointmentConfirmed(props));
}

export function sendRescheduledEmail(
  to: string,
  props: ComponentProps<typeof AppointmentRescheduled>
) {
  return send(to, "Your AppointMe appointment was rescheduled", AppointmentRescheduled(props));
}

export function sendCancelledEmail(
  to: string,
  props: ComponentProps<typeof AppointmentAutoCancelled>
) {
  return send(to, "Your AppointMe appointment was cancelled", AppointmentAutoCancelled(props));
}
