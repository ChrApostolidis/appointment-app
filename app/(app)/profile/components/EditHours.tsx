"use client";
import { useState } from "react";
import { dayNames, orderedDayNames, WorkingHours } from "../data/hoursData";
import { Button, cx, Toggle } from "@/app/components/ui/ui";
import { Alert } from "@/app/components/ui/extra";
import { Dropdown } from "@/app/components/ui/Menu";
import { useToast } from "@/app/components/ui/Toast";
import { updateProviderWorkingHours } from "../actions/profileActions";
import { timeOptions } from "../utils/helper";

type EditHoursProps = {
  setWorkingHours: (hours: WorkingHours) => void;
  tempHours: WorkingHours;
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setTempHours: React.Dispatch<React.SetStateAction<WorkingHours>>;
};

export default function EditHours({
  setWorkingHours,
  tempHours,
  setIsModalOpen,
  setTempHours,
}: EditHoursProps) {
  const toast = useToast();
  // The modal unmounts this form when it closes, so a reopened window starts clean.
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setError(null);
    setIsSaving(true);
    try {
      const res = await updateProviderWorkingHours(tempHours);
      if ("error" in res) {
        setError(res.error);
        return;
      }
      setWorkingHours(structuredClone(tempHours));
      setIsModalOpen(false);
      toast({ variant: "success", title: "Working hours saved" });
    } catch (err) {
      console.error("Failed to update working hours:", err);
      setError("Could not save your working hours. Check your connection and try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const toggleDay = (day: string) => {
    setTempHours((prev) => {
      const current = prev[day];
      const turningOn = !current.enabled;
      return {
        ...prev,
        [day]: {
          ...current,
          enabled: turningOn,
          start: turningOn && current.start === "Closed" ? "09:00" : current.start,
          end: turningOn && current.end === "Closed" ? "17:00" : current.end,
        },
      };
    });
  };

  const setTime = (day: string, field: "start" | "end", value: string) => {
    setTempHours((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const options = timeOptions.map((time) => ({ value: time, label: time }));

  return (
    <>
      <div className="rounded-md border border-border">
        {orderedDayNames.map((day) => (
          <div
            key={day}
            className="flex flex-wrap items-center gap-3 border-b border-border-muted px-3 py-2.5 last:border-b-0"
          >
            <Toggle
              checked={tempHours[day].enabled}
              onChange={() => toggleDay(day)}
              label={`Open on ${dayNames[day]}`}
            />
            <span
              className={cx(
                "w-24 text-sm font-medium",
                tempHours[day].enabled ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {dayNames[day]}
            </span>
            <div className="ml-auto flex items-center gap-2">
              {tempHours[day].enabled === false ? (
                <span className="text-sm text-muted-foreground">Closed</span>
              ) : (
                <>
                  <Dropdown
                    size="xs"
                    value={tempHours[day].start}
                    onChange={(v) => setTime(day, "start", v)}
                    options={options}
                    aria-label={`${dayNames[day]} opening time`}
                  />
                  <span className="text-muted-foreground">–</span>
                  <Dropdown
                    size="xs"
                    align="right"
                    value={tempHours[day].end}
                    onChange={(v) => setTime(day, "end", v)}
                    options={options}
                    aria-label={`${dayNames[day]} closing time`}
                  />
                </>
              )}
            </div>
          </div>
        ))}
      </div>
      {error && (
        <div role="alert" className="mt-4">
          <Alert variant="danger">{error}</Alert>
        </div>
      )}
      <div className="mt-4 flex justify-end">
        <Button variant="primary" onClick={() => handleSave()} disabled={isSaving}>
          {isSaving ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </>
  );
}
