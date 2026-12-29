"use client";

import { Info } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/app/components/ui/Modal";
import { Button } from "@/app/components/ui/ui";
import type { Cancellation } from "../bookingRules";

/** The button on a cancelled card that shows who cancelled and why. */
export default function CancellationDetails({
  cancellation,
  viewer,
  otherName,
  summary,
}: {
  cancellation: Cancellation;
  viewer: "customer" | "provider";
  otherName: string;
  summary: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { by, reason } = cancellation;

  const who =
    by === "system"
      ? `Cancelled automatically, because ${viewer === "provider" ? "you" : otherName} didn't confirm it before it was due to start.`
      : by === viewer
        ? "You cancelled this booking."
        : `${otherName} cancelled this booking.`;

  return (
    <>
      <Button size="sm" icon={Info} onClick={() => setIsOpen(true)}>
        Details
      </Button>
      <Modal
        open={isOpen}
        onClose={() => setIsOpen(false)}
        size="sm"
        title="Cancelled booking"
        description={summary}
      >
        <p className="text-sm text-foreground">{who}</p>
        {by !== "system" && (
          <div className="mt-4 rounded-md border border-border bg-surface-sunken p-3">
            <p className="text-xs font-medium text-muted-foreground">Reason</p>
            <p className="mt-1 text-sm break-words whitespace-pre-wrap text-foreground">
              {reason ?? "No reason given."}
            </p>
          </div>
        )}
      </Modal>
    </>
  );
}
