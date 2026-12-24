import * as React from "react";
import { AppointmentEmail, type AppointmentDetails } from "./AppointmentEmail";
import { c } from "./EmailFrame";

type AppointmentBookedProps = AppointmentDetails;

export default function AppointmentBooked({
  name,
  ...details
}: AppointmentBookedProps) {
  return (
    <AppointmentEmail
      {...details}
      preview={`Your booking with ${details.businessName} was received`}
      heading="Booking received"
      intro={
        <>
          Hi {name}, we have received your booking. It is pending until the
          provider confirms it, and we will let you know once they do.
        </>
      }
      status={{ text: "Status: Pending", color: c.warning }}
      note={
        <>
          If you need to reschedule, you can do it in My appointments before
          the appointment time.
        </>
      }
      signOff="Thank you for using AppointMe!"
    />
  );
}

AppointmentBooked.PreviewProps = {
  name: "Alex",
  businessName: "Sunrise Dental",
  serviceCategory: "Dentist",
  serviceName: "Teeth cleaning",
  startAt: "2026-12-20T10:00:00",
  endAt: "2026-12-20T11:00:00",
} satisfies AppointmentBookedProps;
