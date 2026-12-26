"use client";

import {
  AlertTriangle,
  CalendarDays,
  CheckCircle,
  Clock,
  Mail,
  MapPin,
  XCircle,
} from "lucide-react";
import { Button, StatusLabel, type Status } from "@/app/components/ui/ui";
import { ListCard } from "@/app/components/ui/ListCard";
import ImageRender from "@/app/(app)/book/components/ImageRender";
import { useToast } from "@/app/components/ui/Toast";
import {
  cancelBooking,
  confirmBooking,
  ProviderBookings,
} from "../actions/actions";
import { Modal } from "@/app/components/ui/Modal";
import { useState, useTransition } from "react";

type ProviderAppointmentCardProps = {
  bookings: ProviderBookings;
};

const KNOWN_STATUSES: readonly Status[] = ["Pending", "Upcoming", "Completed", "Cancelled"];

export default function ProviderAppointmentCard({
  bookings,
}: ProviderAppointmentCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [pendingAction, setPendingAction] = useState<
    "cancel" | "confirm" | null
  >(null);
  const toast = useToast();

  const serviceName = bookings.serviceName ?? "Basic Appointment";

  const handleCancel = () => {
    setPendingAction("cancel");
    startTransition(async () => {
      try {
        await cancelBooking(bookings.appointmentId);
        setIsOpen(false);
      } catch (err) {
        console.error("Error cancelling booking:", err);
        toast({
          variant: "danger",
          title: "Could not cancel the booking",
          description: "Please try again in a moment.",
        });
      } finally {
        setPendingAction(null);
      }
    });
  };

  const handleConfirm = () => {
    setPendingAction("confirm");
    startTransition(async () => {
      try {
        await confirmBooking(bookings.appointmentId);
        toast({
          variant: "success",
          title: "Booking confirmed",
          description: `${bookings.name} on ${bookings.date} at ${bookings.startAt}.`,
        });
      } catch (err) {
        console.error("Error confirming booking:", err);
        toast({
          variant: "danger",
          title: "Could not confirm the booking",
          description: "Please try again in a moment.",
        });
      } finally {
        setPendingAction(null);
      }
    });
  };

  const status = bookings.status as Status;

  return (
    <>
      <ListCard
        media={<ImageRender name={bookings.name} />}
        corner={
          KNOWN_STATUSES.includes(status) ? (
            <StatusLabel status={status} />
          ) : (
            <span className="text-sm font-medium text-muted-foreground">{bookings.status}</span>
          )
        }
        actions={
          status === "Pending" && (
            <>
              <Button
                variant="danger"
                size="sm"
                icon={XCircle}
                disabled={isPending}
                onClick={() => setIsOpen(true)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={CheckCircle}
                disabled={isPending}
                onClick={handleConfirm}
              >
                {pendingAction === "confirm" && isPending ? "Confirming..." : "Confirm"}
              </Button>
            </>
          )
        }
      >
        <p className="truncate text-base font-medium text-foreground">{bookings.name}</p>
        <p className="truncate text-sm text-muted-foreground">{serviceName}</p>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-foreground">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 text-muted-foreground" aria-hidden />
            {bookings.date}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-muted-foreground" aria-hidden />
            {bookings.startAt}&ndash;{bookings.endAt}
          </span>
        </div>
        <div className="mt-2 flex flex-col gap-x-4 gap-y-1 text-xs text-muted-foreground sm:flex-row">
          <span className="flex min-w-0 items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="truncate">{bookings.location}</span>
          </span>
          <span className="flex min-w-0 items-center gap-1">
            <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="truncate">{bookings.email}</span>
          </span>
        </div>
      </ListCard>

      <Modal
        open={isOpen}
        onClose={() => setIsOpen(false)}
        size="sm"
        title="Cancel this booking?"
        footer={
          <Button
            variant="danger"
            disabled={isPending}
            onClick={handleCancel}
          >
            {pendingAction === "cancel" && isPending ? "Cancelling..." : "Yes, cancel"}
          </Button>
        }
      >
        <div className="flex gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-surface-sunken text-danger">
            <AlertTriangle className="h-4 w-4" aria-hidden />
          </div>
          <p className="text-sm text-muted-foreground">
            {serviceName} with{" "}
            <span className="text-foreground">{bookings.name}</span> on{" "}
            {bookings.date} at {bookings.startAt}. This can&apos;t be undone.
          </p>
        </div>
      </Modal>
    </>
  );
}
