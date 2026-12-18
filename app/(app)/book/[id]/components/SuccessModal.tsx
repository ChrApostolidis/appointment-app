import { Check } from "lucide-react";
import { Modal } from "@/app/components/ui/Modal";
import { Button } from "@/app/components/ui/ui";
import { singleProvider } from "../../actions/actions";
import { AppointmentSlot } from "./ConfirmBookingSection";
import { formatTime } from "../../utils/helper";

type SuccessModalProps = {
  provider: singleProvider;
  isOpen: boolean;
  onClose: () => void;
  date: Date | undefined;
  selectedTime: AppointmentSlot | undefined;
  /** The service the customer picked; null means no specific service. */
  serviceName: string | null;
  kind: "booking" | "reschedule";
};

const COPY = {
  booking: {
    title: "Booking requested",
    text: "The provider will confirm it soon. We sent the details to your email.",
  },
  reschedule: {
    title: "Reschedule requested",
    text: "The provider will confirm the new time soon. We sent the details to your email.",
  },
};

export default function SuccessModal({
  isOpen,
  onClose,
  provider,
  date,
  selectedTime,
  serviceName,
  kind,
}: SuccessModalProps) {
  if (!date || !selectedTime) {
    throw new Error("Date or selected time is undefined");
  }

  const rows: [string, string][] = [
    ["Provider", provider.businessName],
    ["Service", serviceName ?? "Basic Appointment"],
    ["Date", date.toLocaleDateString("en-GB")],
    ["Time", `${formatTime(selectedTime.startAt)}–${formatTime(selectedTime.endAt)}`],
  ];

  return (
    <Modal open={isOpen} onClose={onClose} size="sm" title={COPY[kind].title}>
      <div className="flex flex-col items-center py-2 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg border border-success/30 bg-success/10 text-success">
          <Check className="h-6 w-6" strokeWidth={2.5} />
        </div>
        <p className="text-sm text-muted-foreground">
          {COPY[kind].text}
        </p>
        <dl className="mt-4 w-full overflow-hidden rounded-md border border-border text-left">
          {rows.map(([k, v]) => (
            <div
              key={k}
              className="flex justify-between gap-4 border-b border-border-muted px-3 py-2 text-sm last:border-b-0"
            >
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="text-right font-medium text-foreground">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5">
          <Button variant="primary" onClick={onClose} data-autofocus>
            Continue
          </Button>
        </div>
      </div>
    </Modal>
  );
}
