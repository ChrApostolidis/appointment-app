import * as React from "react";
import { AppointmentEmail, type AppointmentDetails } from "./AppointmentEmail";
import { c } from "./EmailFrame";

type AppointmentConfirmedProps = AppointmentDetails;

export default function AppointmentConfirmed({
  name,
  ...details
}: AppointmentConfirmedProps) {
  return (
    <AppointmentEmail
      {...details}
      preview={`Your booking with ${details.businessName} is confirmed`}
      heading="Booking confirmed"
      intro={
        <>
          Hi {name}, good news! {details.businessName} has confirmed your booking.
          Here are the details:
        </>
      }
      status={{ text: "Status: Upcoming", color: c.info }}
      note={
        <>
          If you need to reschedule, you can do it in My appointments before
          the appointment time. The provider will then need to confirm the new time.
        </>
      }
      signOff="Thank you for using AppointMe!"
    />
  );
}

AppointmentConfirmed.PreviewProps = {
  name: "Alex",
  businessName: "Sunrise Dental",
  serviceCategory: "Dentist",
  serviceName: "Teeth cleaning",
  startAt: "2026-12-20T10:00:00",
  endAt: "2026-12-20T11:00:00",
} satisfies AppointmentConfirmedProps;
