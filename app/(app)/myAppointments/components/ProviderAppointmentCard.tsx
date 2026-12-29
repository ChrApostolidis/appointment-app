"use client";

import {
  CalendarDays,
  CheckCircle,
  Clock,
  Mail,
  MapPin,
} from "lucide-react";
import { Button, StatusLabel, type Status } from "@/app/components/ui/ui";
import { ListCard } from "@/app/components/ui/ListCard";
import ImageRender from "@/app/(app)/book/components/ImageRender";
import { useToast } from "@/app/components/ui/Toast";
import {
  confirmBooking,
  ProviderBookings,
} from "../actions/actions";
import { useTransition } from "react";
import CancelControl from "./CancelControl";
import CancellationDetails from "./CancellationDetails";

type ProviderAppointmentCardProps = {
  bookings: ProviderBookings;
};

const KNOWN_STATUSES: readonly Status[] = ["Pending", "Upcoming", "Completed", "Cancelled"];

export default function ProviderAppointmentCard({
  bookings,
}: ProviderAppointmentCardProps) {
  const [isPending, startTransition] = useTransition();
  const toast = useToast();

  const serviceName = bookings.serviceName ?? "Basic Appointment";
  const summary = `${serviceName} on ${bookings.date} at ${bookings.startAt}`;

  const handleConfirm = () => {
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
      }
    });
  };

  const status = bookings.status as Status;

  return (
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
        status === "Pending" || status === "Upcoming" ? (
          <>
            <CancelControl
              appointmentId={bookings.appointmentId}
              summary={summary}
              otherName={bookings.name}
              disabled={isPending}
            />
            {status === "Pending" && (
              <Button
                variant="primary"
                size="sm"
                icon={CheckCircle}
                disabled={isPending}
                onClick={handleConfirm}
              >
                {isPending ? "Confirming..." : "Confirm"}
              </Button>
            )}
          </>
        ) : (
          status === "Cancelled" &&
          bookings.cancellation && (
            <CancellationDetails
              cancellation={bookings.cancellation}
              viewer="provider"
              otherName={bookings.name}
              summary={summary}
            />
          )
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
  );
}
