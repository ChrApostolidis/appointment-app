import { CalendarDays } from "lucide-react";
import { formatTime } from "../../utils/helper";
import { AppointmentSlot } from "./ConfirmBookingSection";
import { Spinner } from "@/app/components/ui/extra";
import { cx } from "@/app/components/ui/ui";

export type AppoinementProps = {
  selectedTime: AppointmentSlot | undefined;
  setSelectedTime: (slot: AppointmentSlot) => void;
  availableAppointments: AppointmentSlot[] | null;
  isLoading: boolean;
  setIsDisabled: (disabled: boolean) => void;
};

/** Time slot grid (S2): one button per free slot, selected = accent border and tinted fill. */
export default function Appoinements({
  selectedTime,
  setSelectedTime,
  availableAppointments,
  isLoading,
  setIsDisabled,
}: AppoinementProps) {
  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
        <Spinner size={16} />
        Loading available times…
      </div>
    );
  }

  if (!availableAppointments) {
    return (
      <div className="flex items-center gap-2 rounded-md border border-dashed border-border px-3 py-6 text-sm text-muted-foreground">
        <CalendarDays className="h-4 w-4 shrink-0" />
        Pick a date to see available times.
      </div>
    );
  }

  if (availableAppointments.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-border px-3 py-6 text-sm text-muted-foreground">
        No free times on this day. Try another date.
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Available times"
      className="grid max-h-[280px] grid-cols-2 gap-1.5 overflow-y-auto p-0.5 sm:grid-cols-3"
    >
      {availableAppointments.map((slot) => {
        const selected = selectedTime?.startAt.getTime() === slot.startAt.getTime();
        return (
          <button
            type="button"
            key={slot.startAt.getTime()}
            aria-pressed={selected}
            onClick={() => {
              setSelectedTime(slot);
              setIsDisabled(false);
            }}
            className={cx(
              "h-9 cursor-pointer rounded-md border text-sm font-medium transition-[border-color,background-color,transform] duration-150",
              "outline-none focus-visible:ring-2 focus-visible:ring-primary",
              selected
                ? "border-primary bg-primary-muted text-primary"
                : "border-border bg-surface hover:-translate-y-px hover:border-primary/50"
            )}
          >
            {formatTime(slot.startAt)}–{formatTime(slot.endAt)}
          </button>
        );
      })}
    </div>
  );
}
