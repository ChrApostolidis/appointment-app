"use client";

import { CalendarClock, MessageSquare, XCircle } from "lucide-react";
import { useState, useTransition } from "react";
import { Alert } from "@/app/components/ui/extra";
import { Modal } from "@/app/components/ui/Modal";
import { Button } from "@/app/components/ui/ui";
import { startConversation } from "@/app/messages/actions/actions";
import { openMessagesPanel } from "@/app/messages/events";
import { CHANGE_NOTICE_HOURS } from "../bookingRules";

/**
 * The Cancel and Reschedule buttons of a confirmed booking that starts too soon to change.
 * Both open a window that says why and offers a message to the provider.
 */
export default function TooLateToChange({
  providerId,
  businessName,
  summary,
}: {
  providerId: string;
  businessName: string;
  summary: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const open = () => {
    setError(null);
    setIsOpen(true);
  };

  const message = () => {
    setError(null);
    startTransition(async () => {
      try {
        const result = await startConversation(providerId);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setIsOpen(false);
        openMessagesPanel(result.data.conversationId);
      } catch (err) {
        console.error("Error opening the conversation:", err);
        setError("Could not open the chat. Please try again.");
      }
    });
  };

  return (
    <>
      <Button variant="danger" size="sm" icon={XCircle} onClick={open}>
        Cancel
      </Button>
      <Button variant="primary" size="sm" icon={CalendarClock} onClick={open}>
        Reschedule
      </Button>

      <Modal
        open={isOpen}
        onClose={() => setIsOpen(false)}
        size="sm"
        title="Too late to change here"
        description={summary}
        footer={
          <Button variant="primary" icon={MessageSquare} disabled={isPending} onClick={message}>
            {isPending ? "Opening chat..." : "Message provider"}
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          {error && (
            <div role="alert">
              <Alert variant="danger">{error}</Alert>
            </div>
          )}
          <p className="text-sm text-muted-foreground">
            Confirmed bookings can be cancelled or rescheduled until {CHANGE_NOTICE_HOURS} hours
            before they start. Send {businessName} a message if you can&apos;t make it. They can
            still cancel it for you.
          </p>
        </div>
      </Modal>
    </>
  );
}
