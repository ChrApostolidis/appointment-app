"use client";

import { CalendarClock, CalendarDays, Clock, MapPin } from "lucide-react";
import { Avatar, Button, Panel, StatusLabel, type Status } from "@/app/components/ui/ui";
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
import Image from "next/image";
import type { MyRating } from "@/app/(app)/ratings/schema";
import RatingControl from "./RatingControl";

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
  const [failedLogo, setFailedLogo] = useState<string | null>(null);
  const showLogo = bookings.logoUrl && failedLogo !== bookings.logoUrl;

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

  const canReschedule =
    (status === "Pending" || status === "Upcoming") && bookings.canReschedule !== false;

  return (
    <Panel className="p-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-6">
        <div className="flex min-w-0 items-center gap-3 md:w-1/3">
          {showLogo ? (
            <Image
              src={bookings.logoUrl!}
              alt=""
              width={40}
              height={40}
              className="h-10 w-10 shrink-0 rounded-md object-cover"
              onError={() => setFailedLogo(bookings.logoUrl)}
            />
          ) : (
            <Avatar name={bookings.businessName || bookings.name} />
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {bookings.businessName}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {bookings.serviceName ?? "Basic Appointment"}
              {bookings.name ? ` with ${bookings.name}` : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-1 flex-wrap gap-x-6 gap-y-1.5 text-sm text-foreground">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 text-muted-foreground" aria-hidden />
            {bookings.date}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-muted-foreground" aria-hidden />
            {bookings.startAt}&ndash;{bookings.endAt}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-muted-foreground" aria-hidden />
            {bookings.location}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 md:justify-end">
          {KNOWN_STATUSES.includes(status) ? (
            <StatusLabel status={status} />
          ) : (
            <span className="text-sm font-medium text-muted-foreground">
              {bookings.status}
            </span>
          )}
          {canReschedule && (
            <Button
              variant="primary"
              size="sm"
              icon={CalendarClock}
              onClick={handleRescheduleClick}
              disabled={isOpening}
            >
              Reschedule
            </Button>
          )}
          {status === "Completed" && rating !== undefined && (
            <RatingControl
              providerId={bookings.providerId}
              businessName={bookings.businessName}
              rating={rating}
            />
          )}
        </div>
      </div>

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
    </Panel>
  );
}
