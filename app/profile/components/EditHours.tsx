"use client";
import { dayNames, orderedDayNames, WorkingHours } from "../data/hoursData";
import { Button, Toggle } from "@/app/components/ui/ui";
import { Dropdown } from "@/app/components/ui/Menu";
import { updateProviderWorkingHours } from "../actions/profileActions";
import { timeOptions } from "../utils/helper";

type EditHoursProps = {
  setWorkingHours: React.Dispatch<React.SetStateAction<WorkingHours>>;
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
  const handleSave = async () => {
    try {
      await updateProviderWorkingHours(tempHours);
    } catch (error) {
      console.error("Failed to update working hours:", error);
    }
    setWorkingHours(structuredClone(tempHours));
    setIsModalOpen(false);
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
      {orderedDayNames.map((day) => (
        <div
          key={day}
          className="lg:p-3 mb-2 flex items-center justify-between rounded-lg bg-muted/50 border border-border"
        >
          <div className="flex flex-col gap-1 lg:gap-4 lg:flex-row">
            <span className="font-medium text-sm text-foreground lg:text-xl">
              {dayNames[day]}
            </span>
            <Toggle
              checked={tempHours[day].enabled}
              onChange={() => toggleDay(day)}
              label={`Open on ${dayNames[day]}`}
            />
          </div>
          <div className="flex gap-1">
            {tempHours[day].enabled === false ? (
              <span className="text-sm text-foreground lg:text-lg">Closed</span>
            ) : (
              <>
                <Dropdown
                  value={tempHours[day].start}
                  onChange={(v) => setTime(day, "start", v)}
                  options={options}
                  size="md"
                  aria-label={`${dayNames[day]} opening time`}
                />
                <Dropdown
                  value={tempHours[day].end}
                  onChange={(v) => setTime(day, "end", v)}
                  options={options}
                  size="md"
                  aria-label={`${dayNames[day]} closing time`}
                />
              </>
            )}
          </div>
        </div>
      ))}
      <div className="flex justify-center items-center mt-5 lg:px-10">
        <Button variant="primary" onClick={() => handleSave()} className="w-full">
          Save Changes
        </Button>
      </div>
    </>
  );
}
