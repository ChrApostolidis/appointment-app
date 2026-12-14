import { StoredWeeklyHours } from "@/drizzle/schema";
import { cx } from "@/app/components/ui/ui";
import { dayNames, orderedDayNames } from "../data/hoursData";

export default function Hours({ data }: { data: StoredWeeklyHours | null }) {
  if (!data) {
    return (
      <div className="px-4 py-8 text-center">
        <h3 className="text-base font-medium text-foreground">
          Set up your working hours
        </h3>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          Click Edit hours and choose the days and times clients can book you.
        </p>
      </div>
    );
  }

  return (
    <ul>
      {orderedDayNames.map((day) => (
        <li
          key={day}
          className="flex items-center justify-between gap-3 border-b border-border-muted px-4 py-2.5 last:border-b-0"
        >
          <span
            className={cx(
              "text-sm font-medium",
              data[day].enabled ? "text-foreground" : "text-muted-foreground"
            )}
          >
            {dayNames[day]}
          </span>
          <span
            className={cx(
              "text-sm tabular-nums",
              data[day].enabled ? "text-foreground" : "text-muted-foreground"
            )}
          >
            {data[day].enabled
              ? `${data[day].start}–${data[day].end}`
              : "Closed"}
          </span>
        </li>
      ))}
    </ul>
  );
}
