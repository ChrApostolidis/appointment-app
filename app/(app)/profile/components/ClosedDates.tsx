"use client";

import { useState } from "react";
import { Pencil, X } from "lucide-react";
import { Button, Panel, PanelHeader } from "@/app/components/ui/ui";
import { Modal } from "@/app/components/ui/Modal";
import { Alert } from "@/app/components/ui/extra";
import { useToast } from "@/app/components/ui/Toast";
import { updateProviderClosedDates } from "../actions/profileActions";
import { addMonths, format, startOfMonth, startOfToday } from "date-fns";
import { Calendar } from "@/components/ui/calendar";

type ClosedDatesProps = {
  initialDates: string[];
};

export default function ClosedDates({ initialDates }: ClosedDatesProps) {
  const toast = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [closedDates, setClosedDates] = useState<string[]>(initialDates);
  const [pendingDates, setPendingDates] = useState<string[]>(initialDates);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const today = startOfToday();

  const selectedDates = pendingDates.map((d) => new Date(d + "T00:00:00"));

  const handleSelect = (date: Date | undefined) => {
    if (!date) return;
    // The day that was clicked. toISOString() would turn local midnight into the day before.
    const iso = format(date, "yyyy-MM-dd");
    setPendingDates((prev) =>
      prev.includes(iso) ? prev.filter((d) => d !== iso) : [...prev, iso]
    );
  };

  const handleRemove = (date: string) => {
    setPendingDates((prev) => prev.filter((d) => d !== date));
  };

  const handleSave = async () => {
    setError(null);
    setIsSaving(true);
    try {
      const res = await updateProviderClosedDates(pendingDates);
      if ("error" in res) {
        setError(res.error);
        return;
      }
      setClosedDates(pendingDates);
      setIsModalOpen(false);
      toast({ variant: "success", title: "Closed dates saved" });
    } catch (err) {
      console.error("Failed to update closed dates:", err);
      setError("Could not save your closed dates. Check your connection and try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpen = () => {
    setPendingDates(closedDates);
    setError(null);
    setIsModalOpen(true);
  };

  const formatDate = (iso: string) =>
    new Date(iso + "T00:00:00").toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  return (
    <Panel>
      <PanelHeader
        title="Closed dates"
        info="Dates you won't be available. Clients can't book them."
        action={
          <Button size="xs" icon={Pencil} onClick={handleOpen}>
            Manage dates
          </Button>
        }
      />
      <div className="px-4 py-3.5">
        {closedDates.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {closedDates
              .slice()
              .sort()
              .map((date) => (
                <li
                  key={date}
                  className="rounded-md border border-border bg-surface-sunken px-2.5 py-1 text-sm text-foreground"
                >
                  {formatDate(date)}
                </li>
              ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No closed dates set.</p>
        )}
      </div>

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Manage closed dates"
        footer={
          <Button variant="primary" onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save changes"}
          </Button>
        }
      >
        <div className="flex justify-center">
          <Calendar
            mode="single"
            selected={undefined}
            onSelect={handleSelect}
            disabled={{ before: today }}
            modifiers={{ closed: selectedDates }}
            modifiersClassNames={{
              closed: "bg-primary text-primary-foreground rounded-md",
            }}
            captionLayout="dropdown"
            startMonth={startOfMonth(today)}
            endMonth={addMonths(startOfMonth(today), 12)}
            className="rounded-md border border-border bg-surface text-foreground"
          />
        </div>

        {pendingDates.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-sm font-medium text-foreground">
              Blocked dates
            </p>
            <ul className="flex flex-wrap gap-2">
              {pendingDates
                .slice()
                .sort()
                .map((date) => (
                  <li
                    key={date}
                    className="inline-flex items-center gap-1 rounded-md border border-border bg-surface-sunken py-1 pr-1 pl-2.5 text-sm text-foreground"
                  >
                    {formatDate(date)}
                    <button
                      type="button"
                      onClick={() => handleRemove(date)}
                      aria-label={`Remove ${formatDate(date)}`}
                      className="cursor-pointer rounded p-1 text-subtle hover:text-danger"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        )}

        {error && (
          <div role="alert" className="mt-4">
            <Alert variant="danger">{error}</Alert>
          </div>
        )}
      </Modal>
    </Panel>
  );
}
