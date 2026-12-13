"use client";

import { cx } from "./ui";

/** One date chip: `value` is what onDay reports, `weekday` and `date` are the two printed lines. */
export type SlotDay = { value: string; weekday: string; date: string; closed?: boolean };

/** Date chips + time grid. Selected = accent border + tinted fill; taken slots are struck through. */
export function SlotPicker({
  days,
  times,
  taken,
  day,
  time,
  onDay,
  onTime,
}: {
  days: SlotDay[];
  /** Time labels, e.g. "09:30". */
  times: string[];
  /** Times that are already booked. */
  taken?: ReadonlySet<string>;
  day: string | null;
  time: string | null;
  onDay: (d: string) => void;
  onTime: (t: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div>
        <div className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Day</div>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((d) => {
            const selected = d.value === day;
            return (
              <button
                type="button"
                key={d.value}
                disabled={d.closed}
                onClick={() => onDay(d.value)}
                className={cx(
                  "flex h-14 cursor-pointer flex-col items-center justify-center rounded-md border text-sm transition-[border-color,background-color,transform] duration-150",
                  "disabled:cursor-not-allowed disabled:opacity-40",
                  selected
                    ? "border-primary bg-primary-muted text-primary"
                    : "border-border bg-surface hover:-translate-y-px hover:border-primary/50"
                )}
              >
                <span className="text-xs text-muted-foreground">{d.weekday}</span>
                <span className="font-medium">{d.date}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Time</div>
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
          {times.map((t) => {
            const isTaken = taken?.has(t) ?? false;
            const selected = t === time;
            return (
              <button
                type="button"
                key={t}
                disabled={!day || isTaken}
                onClick={() => onTime(t)}
                className={cx(
                  "h-9 cursor-pointer rounded-md border text-sm font-medium transition-[border-color,background-color,transform] duration-150",
                  "disabled:cursor-not-allowed",
                  isTaken && "text-subtle line-through",
                  !day && !isTaken && "opacity-40",
                  selected
                    ? "border-primary bg-primary-muted text-primary"
                    : "border-border bg-surface enabled:hover:-translate-y-px enabled:hover:border-primary/50"
                )}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
