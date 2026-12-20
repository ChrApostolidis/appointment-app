"use client";

import { addDays, format, nextMonday } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import "@/app/(app)/calendar/calendar.css";
import { cx } from "@/app/components/ui/ui";

/*
 * One week of a provider's calendar, small enough for the marketing page. Events use the classes of
 * the real calendar (calendar.css), so their colours and shape are the app's own.
 */

/** day: 0 = Monday. hour: start, every booking is one hour like in the app. */
export type WeekEvent = { id: string; name: string; day: number; hour: number; status: "Pending" | "Upcoming" };
export type OpenHours = { start: number; end: number } | null;

/** The Monday the demo week starts on, the first one after today. */
export const weekStart = (today: string) => nextMonday(new Date(`${today}T12:00:00`));
export const hourLabel = (h: number) => `${String(h).padStart(2, "0")}:00`;

const ROW = 30;

export function WeekGrid({
  today,
  from,
  to,
  open,
  events,
}: {
  today: string;
  /** First and last hour shown. */
  from: number;
  to: number;
  /** Opening hours for each day, Monday first. Closed time is hatched. */
  open: OpenHours[];
  events: WeekEvent[];
}) {
  const monday = weekStart(today);
  const height = (to - from) * ROW;

  return (
    <div className="app-calendar overflow-hidden rounded-md border border-border bg-surface">
      <div className="grid grid-cols-[2.75rem_repeat(7,minmax(0,1fr))] border-b border-border bg-surface-sunken">
        <span />
        {open.map((hours, d) => {
          const date = addDays(monday, d);
          return (
            <span key={d} className={cx("border-l border-border py-1.5 text-center text-xs", hours ? "text-foreground" : "text-subtle")}>
              <span className="block font-semibold">{format(date, "EEE")}</span>
              <span className="text-muted-foreground">{format(date, "d")}</span>
            </span>
          );
        })}
      </div>
      <div className="grid grid-cols-[2.75rem_repeat(7,minmax(0,1fr))]" style={{ height }}>
        <div className="relative">
          {Array.from({ length: to - from }, (_, i) => (
            <span key={i} className="absolute right-1.5 pt-1 font-mono text-[0.6875rem] leading-none text-muted-foreground" style={{ top: i * ROW }}>
              {hourLabel(from + i)}
            </span>
          ))}
        </div>
        {open.map((hours, d) => (
          <div
            key={d}
            className="relative border-l border-border"
            style={{
              backgroundColor: "var(--surface-sunken)",
              backgroundImage: "repeating-linear-gradient(135deg, var(--border-muted) 0 1px, transparent 1px 7px)",
            }}
          >
            {hours && (
              <div
                className="absolute inset-x-0 bg-surface transition-[top,height] duration-300"
                style={{
                  top: (hours.start - from) * ROW,
                  height: (hours.end - hours.start) * ROW,
                  backgroundImage: `repeating-linear-gradient(to bottom, var(--border-muted) 0 1px, transparent 1px ${ROW}px)`,
                }}
              />
            )}
            <AnimatePresence>
              {events
                .filter((e) => e.day === d)
                .map((e) => (
                  <motion.div
                    key={e.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    title={`${e.name}, ${hourLabel(e.hour)}, ${e.status}`}
                    className={cx("fc-event app-event absolute inset-x-0 flex items-center", `app-event-${e.status.toLowerCase()}`)}
                    style={{ top: (e.hour - from) * ROW, height: ROW - 2 }}
                  >
                    <span className="app-event-title min-w-0 px-0.5 max-sm:text-[0.625rem]! max-sm:text-clip! sm:px-1.5">{e.name}</span>
                  </motion.div>
                ))}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}
