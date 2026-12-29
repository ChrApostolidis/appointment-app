"use client";

import { CalendarClock, CalendarDays, Clock, MapPin } from "lucide-react";
import { Button, StatusLabel, type Status } from "@/app/components/ui/ui";
import { ListCard } from "@/app/components/ui/ListCard";
import { useToast } from "@/app/components/ui/Toast";
import { Bookings } from "../actions/actions";
import { Modal } from "@/app/components/ui/Modal";
import Appoinements from "@/app/(app)/book/[id]/components/Appoinements";
import ContainerCalendar from "@/app/(app)/book/[id]/components/ContainerCalendar";
import { useState } from "react";
import { AppointmentSlot } from "@/app/(app)/book/[id]/components/ConfirmBookingSection";
import FailedModal from "@/app/(app)/book/[id]/components/FailedModal";
import SuccessModal from "@/app/(app)/book/[id]/components/SuccessModal";
import { WorkingHours } from "@/app/(app)/profile/data/hoursData";
import { getProviderWorkingHoursById } from "@/app/(app)/profile/actions/profileActions";
import { getProviderById, singleProvider } from "@/app/(app)/book/actions/actions";
import { useRouter } from "next/navigation";
import ImageRender from "@/app/(app)/book/components/ImageRender";
import type { MyRating } from "@/app/(app)/ratings/schema";
import CancelControl from "./CancelControl";
import CancellationDetails from "./CancellationDetails";
import RatingControl from "./RatingControl";
import TooLateToChange from "./TooLateToChange";

type AppointmentCardProps = {
  bookings: Bookings;
  /** Null when not rated yet. The demo screens leave it out, which hides the rating button. */
  rating?: MyRating | null;
};

const KNOWN_STATUSES: readonly Status[] = ["Pending", "Upcoming", "Completed", "Cancelled"];

export default function AppointmentCard({ bookings, rating }: AppointmentCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const toast = useToast();
  const status = bookings.status as Status;
  const [isOpening, setIsOpening] = useState(false);
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [isDisabled, setIsDisabled] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showFailed, setShowFailed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [availableAppointments, setAvailableAppointments] = useState<
    AppointmentSlot[] | null
  >(null);
  const [selectedTime, setSelectedTime] = useState<AppointmentSlot | undefined>(
    undefined,
  );
  const [workingHours, setWorkingHours] = useState<WorkingHours | undefined>(
    undefined,
  );
  const [provider, setProvider] = useState<singleProvider | null>(null);

  const handleReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsDisabled(true);
    try {
      if (!selectedTime) throw new Error("No time selected");

      const res = await fetch("/api/reschedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appointmentId: bookings.appointmentId,
          startAt: selectedTime.startAt,
          endAt: selectedTime.endAt,
        }),
      });
      const data = await res.json();

      // A refusal says why, and the card may be out of date.
      if (res.status === 409) {
        toast({
          variant: "danger",
          title: "Could not reschedule",
          description: data.error,
        });
        router.refresh();
        return;
      }
      if (!res.ok) {
        throw new Error(data.error || "Request failed");
      }
      setShowSuccess(true);
    } catch (err) {
      setShowFailed(true);
      console.error("Error rescheduling appointment:", err);
    } finally {
      setIsDisabled(false);
      setIsOpen(false);
    }
  };

  const handleRescheduleClick = async () => {
    setIsOpening(true);
    try {
      const hours = await getProviderWorkingHoursById(bookings.providerId);
      const providerData = await getProviderById(bookings.providerId);

      if (!hours) {
        console.log("Error fetching working hours");
        toast({
          variant: "danger",
          title: "Could not load availability",
          description: "Please try again in a moment.",
        });
        return;
      }

      setWorkingHours(hours);
      setProvider(providerData);
      setIsOpen(true);
    } finally {
      setIsOpening(false);
    }
  };

  const isOpenBooking = status === "Pending" || status === "Upcoming";
  const canReschedule = isOpenBooking && bookings.canReschedule !== false;
  const summary = `${bookings.serviceName ?? "Basic Appointment"} on ${bookings.date} at ${bookings.startAt}`;

  const canRate = status === "Completed" && rating !== undefined;

  return (
    <>
      <ListCard
        media={<ImageRender name={bookings.businessName || bookings.name} src={bookings.logoUrl} />}
        corner={
          KNOWN_STATUSES.includes(status) ? (
            <StatusLabel status={status} />
          ) : (
            <span className="text-sm font-medium text-muted-foreground">{bookings.status}</span>
          )
        }
        actions={
          canReschedule && bookings.canCancel === "tooLate" ? (
            <TooLateToChange
              providerId={bookings.providerId}
              businessName={bookings.businessName}
              summary={summary}
            />
          ) : canReschedule ? (
            <>
              {bookings.canCancel && (
                <CancelControl
                  appointmentId={bookings.appointmentId}
                  summary={summary}
                  otherName={bookings.businessName}
                />
              )}
              <Button
                variant="primary"
                size="sm"
                icon={CalendarClock}
                onClick={handleRescheduleClick}
                disabled={isOpening}
              >
                Reschedule
              </Button>
            </>
          ) : status === "Cancelled" && bookings.cancellation ? (
            <CancellationDetails
              cancellation={bookings.cancellation}
              viewer="customer"
              otherName={bookings.businessName}
              summary={summary}
            />
          ) : (
            canRate && (
              <RatingControl
                providerId={bookings.providerId}
                businessName={bookings.businessName}
                rating={rating}
              />
            )
          )
        }
      >
        <p className="truncate text-base font-medium text-foreground">{bookings.businessName}</p>
        <p className="truncate text-sm text-muted-foreground">
          {bookings.serviceName ?? "Basic Appointment"}
          {bookings.name ? ` with ${bookings.name}` : ""}
        </p>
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
        <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span className="truncate">{bookings.location}</span>
        </p>
      </ListCard>

      <Modal
        open={isOpen}
        onClose={() => setIsOpen(false)}
        size="lg"
        title="Reschedule appointment"
        description={`${bookings.serviceName ?? "Basic Appointment"} with ${bookings.businessName}`}
        footer={
          <Button
            variant="primary"
            type="submit"
            form={`reschedule-${bookings.appointmentId}`}
            disabled={isDisabled}
          >
            Reschedule appointment
          </Button>
        }
      >
        <form
          id={`reschedule-${bookings.appointmentId}`}
          onSubmit={handleReschedule}
        >
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-2 border-b border-border pb-2">
              <CalendarDays size={16} className="text-muted-foreground" />
              <p className="text-sm font-medium text-foreground">Select date</p>
            </div>
            <ContainerCalendar
              setIsLoading={setIsLoading}
              setAvailableAppointments={setAvailableAppointments}
              date={date}
              setDate={setDate}
              providerId={bookings.providerId}
              workingHours={workingHours}
            />
            <div className="flex items-center gap-2 border-b border-border pb-2">
              <Clock size={16} className="text-muted-foreground" />
              <p className="text-sm font-medium text-foreground">Select time</p>
            </div>
            <Appoinements
              isLoading={isLoading}
              availableAppointments={availableAppointments}
              selectedTime={selectedTime}
              setSelectedTime={setSelectedTime}
              setIsDisabled={setIsDisabled}
            />
          </div>
        </form>
      </Modal>

      {showSuccess && provider && (
        <SuccessModal
          date={date}
          selectedTime={selectedTime}
          provider={provider}
          serviceName={bookings.serviceName}
          kind="reschedule"
          isOpen={showSuccess}
          onClose={() => {
            setShowSuccess(false);
            router.refresh();
          }}
        />
      )}

      {showFailed && (
        <FailedModal isOpen={showFailed} onClose={() => setShowFailed(false)} />
      )}
    </>
  );
}
