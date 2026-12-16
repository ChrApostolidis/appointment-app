"use client";
import { Button, cx } from "@/app/components/ui/ui";
import { Modal } from "@/app/components/ui/Modal";
import ContainerCalendar from "./ContainerCalendar";
import { CalendarPlus } from "lucide-react";
import { useState } from "react";
import { WorkingHours } from "@/app/(app)/profile/data/hoursData";
import Appoinements from "./Appoinements";
import SuccessModal from "./SuccessModal";
import { singleProvider } from "../../actions/actions";
import FailedModal from "./FailedModal";
import { Service } from "@/drizzle/schema";
import { formatTime } from "../../utils/helper";
import { formatPrice } from "@/lib/utils";

export type AppointmentSlot = {
  startAt: Date;
  endAt: Date;
};

function parseInitialDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
      {children}
    </div>
  );
}

export default function ConfirmBookingSection({
  provider,
  providerId,
  workingHours,
  userId,
  services,
  initialDate,
  autoOpen,
}: {
  provider: singleProvider;
  providerId: string;
  workingHours: WorkingHours;
  userId: string;
  services: Service[];
  initialDate?: string;
  autoOpen?: boolean;
}) {
  const [isModalOpen, setIsModalOpen] = useState(Boolean(autoOpen && initialDate));
  const [step, setStep] = useState<1 | 2>(1);
  const [date, setDate] = useState<Date | undefined>(
    initialDate ? parseInitialDate(initialDate) : undefined
  );
  const [selectedTime, setSelectedTime] = useState<AppointmentSlot | undefined>(
    undefined
  );
  const [isLoading, setIsLoading] = useState(false);
  const [availableAppointments, setAvailableAppointments] = useState<
    AppointmentSlot[] | null
  >(null);
  const [isDisabled, setIsDisabled] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showFailed, setShowFailed] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  // The chosen time only counts while it is still one of the slots for the picked date
  const timeIsValid =
    !!selectedTime &&
    !!availableAppointments?.some(
      (s) => String(s.startAt) === String(selectedTime.startAt)
    );

  const handleBooking = async () => {
    setIsDisabled(true);
    setSubmitting(true);
    try {
      if (!selectedTime) throw new Error("No time selected");

      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId,
          customerId: userId,
          startAt: selectedTime.startAt,
          endAt: selectedTime.endAt,
          businessName: provider.businessName,
          serviceCategory: provider.serviceCategory,
          ...(selectedService
            ? { serviceId: selectedService.id, serviceName: selectedService.name }
            : {}),
        }),
      });
      const data = await res.json();
      console.log("Response data:", data);

      if (!res.ok) {
        throw new Error(data.message || "Request failed");
      }
      setShowSuccess(true);
    } catch (err) {
      setShowFailed(true);
      console.log("Error booking appointment:", err);
    } finally {
      setIsDisabled(false);
      setSubmitting(false);
      setIsModalOpen(false);
      setStep(1);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setStep(1);
  };

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const serviceOptions = [
    { id: "", name: "Basic Appointment", description: "No specific service", price: null as number | null },
    ...services.map((s) => ({ id: s.id, name: s.name, description: s.description, price: s.price as number | null })),
  ];

  const dateLabel = date
    ? date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    : "";

  const summary: [string, string][] = [
    ["Provider", provider.businessName],
    ["Service", selectedService?.name ?? "Basic Appointment"],
    ["Date", dateLabel],
    ["Time", selectedTime ? `${formatTime(selectedTime.startAt)}–${formatTime(selectedTime.endAt)}` : ""],
  ];

  return (
    <>
      <Button onClick={handleOpenModal} variant="primary" icon={CalendarPlus}>
        Book appointment
      </Button>
      <Modal
        open={isModalOpen}
        onClose={handleCloseModal}
        size="xl"
        title={`Book with ${provider.businessName}`}
        description={step === 1 ? "Choose a service, a date and a time." : "Check the details and confirm."}
        footer={
          <>
            <span className="mr-auto text-xs text-muted-foreground">Step {step} of 2</span>
            {step === 1 ? (
              <Button
                variant="primary"
                disabled={!timeIsValid || isDisabled || isLoading}
                onClick={() => setStep(2)}
              >
                Next
              </Button>
            ) : (
              <>
                <Button onClick={() => setStep(1)} disabled={submitting}>
                  Back
                </Button>
                <Button
                  variant="primary"
                  disabled={isDisabled || submitting || !timeIsValid || isLoading}
                  onClick={handleBooking}
                  data-autofocus
                >
                  {submitting ? "Booking…" : "Confirm appointment"}
                </Button>
              </>
            )}
          </>
        }
      >
        {/* Both steps stay mounted so the chosen date and times survive Back; only one is shown. */}
        <div className={step === 1 ? "space-y-5" : "hidden"}>
          <div>
            <SectionLabel>Service</SectionLabel>
            <div role="radiogroup" aria-label="Service" className="grid gap-1.5 sm:grid-cols-2">
              {serviceOptions.map((s) => {
                const selected = (selectedService?.id ?? "") === s.id;
                return (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    key={s.id || "basic"}
                    onClick={() =>
                      setSelectedService(services.find((x) => x.id === s.id) ?? null)
                    }
                    className={cx(
                      "flex w-full cursor-pointer items-center gap-3 rounded-md border px-3 py-2.5 text-left transition-colors duration-150",
                      "outline-none focus-visible:ring-2 focus-visible:ring-primary",
                      selected
                        ? "border-primary bg-primary-muted"
                        : "border-border bg-surface hover:border-primary/50"
                    )}
                  >
                    <span
                      className={cx(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                        selected ? "border-primary bg-primary" : "border-border bg-surface-sunken"
                      )}
                    >
                      {selected && <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-foreground">{s.name}</span>
                      {s.description && (
                        <span className="block truncate text-xs text-muted-foreground">{s.description}</span>
                      )}
                    </span>
                    {s.price !== null && (
                      <span className="text-sm font-medium text-foreground">{formatPrice(s.price)}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <SectionLabel>Date</SectionLabel>
              <ContainerCalendar
                setIsLoading={setIsLoading}
                setAvailableAppointments={setAvailableAppointments}
                date={date}
                setDate={setDate}
                providerId={providerId}
                workingHours={workingHours}
              />
            </div>
            <div>
              <SectionLabel>Time</SectionLabel>
              <Appoinements
                isLoading={isLoading}
                availableAppointments={availableAppointments}
                selectedTime={selectedTime}
                setSelectedTime={setSelectedTime}
                setIsDisabled={setIsDisabled}
              />
            </div>
          </div>
        </div>

        {step === 2 && (
          <div className="rounded-md border border-border bg-surface">
            <div className="border-b border-border px-4 py-2.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Your booking
            </div>
            <dl className="space-y-2 px-4 py-3 text-sm">
              {summary.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="text-right text-foreground">{v}</dd>
                </div>
              ))}
              {selectedService && (
                <div className="flex justify-between gap-4 border-t border-border-muted pt-2 font-medium">
                  <dt className="text-foreground">Price</dt>
                  <dd className="text-foreground">{formatPrice(selectedService.price)}</dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </Modal>

      {showSuccess && (
        <SuccessModal
          date={date}
          selectedTime={selectedTime}
          provider={provider}
          isOpen={showSuccess}
          onClose={() => setShowSuccess(false)}
        />
      )}

      {showFailed && (
        <FailedModal isOpen={showFailed} onClose={() => setShowFailed(false)} />
      )}
    </>
  );
}
