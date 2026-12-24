import * as React from "react";
import { AppointmentEmail, type AppointmentDetails } from "./AppointmentEmail";
import { c } from "./EmailFrame";

type AppointmentRescheduledProps = AppointmentDetails;

export default function AppointmentRescheduled({
  name,
  ...details
}: AppointmentRescheduledProps) {
  return (
    <AppointmentEmail
      {...details}
      preview={`Your appointment with ${details.businessName} was rescheduled`}
      heading="Appointment rescheduled"
      intro={
        <>
          Hi {name}, your appointment has been rescheduled. Here are the new
          details:
        </>
      }
      status={{ text: "Status: Pending provider confirmation", color: c.warning }}
      dateLabel="New Date: "
      timeLabel="New Time: "
      note={
        <>
          Your appointment is now pending confirmation from the provider. If
          you need to make further changes, please make them in My appointments
          before the appointment time.
        </>
      }
      signOff="Thank you for using AppointMe!"
    />
  );
}

AppointmentRescheduled.PreviewProps = {
  name: "Alex",
  businessName: "Sunrise Dental",
  serviceCategory: "Dentist",
  serviceName: "Teeth cleaning",
  startAt: "2026-12-20T10:00:00",
  endAt: "2026-12-20T11:00:00",
} satisfies AppointmentRescheduledProps;
