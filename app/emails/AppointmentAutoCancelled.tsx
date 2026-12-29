import * as React from "react";
import { AppointmentEmail, type AppointmentDetails } from "./AppointmentEmail";
import { c } from "./EmailFrame";

type AppointmentAutoCancelledProps = AppointmentDetails & {
  /** Why it was cancelled, as the rest of the opening sentence. Defaults to the unconfirmed-booking reason. */
  reason?: string;
  /** Passed only when the email goes to the provider: adds a row and leaves out the booking sentence. */
  customerName?: string;
  /** What the person who cancelled wrote, quoted under the details. */
  message?: string | null;
};

export default function AppointmentAutoCancelled({
  name,
  reason = "unfortunately your appointment was automatically cancelled because the provider did not confirm it before the scheduled time",
  customerName,
  message,
  ...details
}: AppointmentAutoCancelledProps) {
  return (
    <AppointmentEmail
      {...details}
      customerName={customerName}
      preview={`Your appointment with ${customerName ?? details.businessName} was cancelled`}
      heading="Appointment cancelled"
      intro={
        <>
          Hi {name}, {reason}. Here are the details of the cancelled appointment:
        </>
      }
      status={{ text: "Status: Cancelled", color: c.danger }}
      note={
        (message || !customerName) && (
          <>
            {message && <>Reason given: &ldquo;{message}&rdquo;</>}
            {message && !customerName && (
              <>
                <br />
                <br />
              </>
            )}
            {!customerName &&
              "You can book a new appointment with this provider or another provider on the Book page."}
          </>
        )
      }
      signOff="We apologise for the inconvenience."
    />
  );
}

AppointmentAutoCancelled.PreviewProps = {
  name: "Alex",
  businessName: "Sunrise Dental",
  serviceCategory: "Dentist",
  serviceName: "Teeth cleaning",
  startAt: "2026-12-20T10:00:00",
  endAt: "2026-12-20T11:00:00",
} satisfies AppointmentAutoCancelledProps;
