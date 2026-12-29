"use client";

import { XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useId, useState, useTransition } from "react";
import { Alert, Field } from "@/app/components/ui/extra";
import { Modal } from "@/app/components/ui/Modal";
import { useToast } from "@/app/components/ui/Toast";
import { Button, Textarea } from "@/app/components/ui/ui";
import { cancelBooking } from "../actions/actions";
import { CANCEL_REASON_MAX_LENGTH } from "../bookingRules";

/** The Cancel button of a booking card and its window, for the customer and the provider. */
export default function CancelControl({
  appointmentId,
  summary,
  otherName,
  disabled,
}: {
  appointmentId: string;
  /** What and when, for example "Strength session on 28/12/2026 at 10:00". */
  summary: string;
  /** The person or business on the other side, who gets to see the reason. */
  otherName: string;
  disabled?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const toast = useToast();
  const id = useId();
  const formId = `${id}-form`;
  const reasonId = `${id}-reason`;
  const countId = `${id}-count`;

  const open = () => {
    setReason("");
    setError(null);
    setIsOpen(true);
  };

  const close = () => {
    if (!isPending) setIsOpen(false);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (isPending) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await cancelBooking(appointmentId, reason);
        setIsOpen(false);
        if (result.error) {
          // A toast, because the refreshed card may no longer have this window.
          toast({
            variant: "danger",
            title: "Could not cancel the booking",
            description: result.error,
          });
          router.refresh();
          return;
        }
        toast({ variant: "success", title: "Booking cancelled", description: summary });
      } catch (err) {
        console.error("Error cancelling booking:", err);
        setError("Could not cancel the booking. Please try again.");
      }
    });
  };

  return (
    <>
      <Button variant="danger" size="sm" icon={XCircle} disabled={disabled} onClick={open}>
        Cancel
      </Button>

      <Modal
        open={isOpen}
        onClose={close}
        size="sm"
        title="Cancel this booking?"
        description={summary}
        footer={
          <Button variant="danger" type="submit" form={formId} disabled={isPending}>
            {isPending ? "Cancelling..." : "Yes, cancel"}
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          {error && (
            <div role="alert">
              <Alert variant="danger">{error}</Alert>
            </div>
          )}
          <form id={formId} onSubmit={submit} className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              The time opens up for someone else. This can&apos;t be undone.
            </p>
            <div>
              <Field label="Reason (optional)" htmlFor={reasonId}>
                <Textarea
                  id={reasonId}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  maxLength={CANCEL_REASON_MAX_LENGTH}
                  aria-describedby={countId}
                />
              </Field>
              <p id={countId} className="mt-1 flex justify-between gap-3 text-xs text-muted-foreground">
                <span>{otherName} will see this.</span>
                <span>
                  {reason.length}/{CANCEL_REASON_MAX_LENGTH}
                </span>
              </p>
            </div>
          </form>
        </div>
      </Modal>
    </>
  );
}
