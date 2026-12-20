/*
 * The app's real emails, rendered on the server with demo data. The templates are the ones in
 * app/emails, so what visitors see is what customers get.
 */
import { render } from "@react-email/components";
import AppointmentAutoCancelled from "@/app/emails/AppointmentAutoCancelled";
import AppointmentBooked from "@/app/emails/NotificationBooking";
import AppointmentRescheduled from "@/app/emails/NotificationReschedule";
import Welcome from "@/app/emails/Welcome";
import { addDaysToKey, zonedDateTime } from "@/lib/appTime";
import { demo, type DemoDays } from "./demo";

export type EmailKey = "booked" | "rescheduled" | "cancelled" | "welcome";
export type DemoEmail = { key: EmailKey; subject: string; preview: string; time: string; html: string };

export async function demoEmails({ today, bookingDay }: DemoDays): Promise<DemoEmail[]> {
  const at = (day: string, time: string) => zonedDateTime(day, time).toISOString();
  const details = { name: "Mary", businessName: demo.name, serviceCategory: demo.category, serviceName: demo.service };
  const moved = addDaysToKey(bookingDay, 1);
  const missed = addDaysToKey(today, -1);

  const [booked, rescheduled, cancelled, welcome] = await Promise.all([
    render(<AppointmentBooked {...details} startAt={at(bookingDay, "11:00")} endAt={at(bookingDay, "12:00")} />),
    render(<AppointmentRescheduled {...details} startAt={at(moved, "14:00")} endAt={at(moved, "15:00")} />),
    render(
      <AppointmentAutoCancelled
        name="Mary"
        businessName="Fix It Plumbing"
        serviceCategory="Plumber"
        serviceName="Leak repair"
        startAt={at(missed, "09:00")}
        endAt={at(missed, "10:00")}
      />
    ),
    render(<Welcome firstName="Mary" role="user" />),
  ]);

  // Subjects as in lib/mail.ts
  return [
    { key: "rescheduled", subject: "Your AppointMe appointment was rescheduled", preview: `Your appointment with ${demo.name} was rescheduled`, time: "10:24", html: rescheduled },
    { key: "booked", subject: "Booking received | AppointMe", preview: `Your booking with ${demo.name} was received`, time: "10:02", html: booked },
    { key: "cancelled", subject: "Your AppointMe appointment was cancelled", preview: "Your appointment with Fix It Plumbing was cancelled", time: "Yesterday", html: cancelled },
    { key: "welcome", subject: "Welcome to AppointMe!", preview: "Welcome to AppointMe, Mary", time: "Last week", html: welcome },
  ];
}
