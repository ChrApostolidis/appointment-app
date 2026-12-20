"use client";

import { addDays, format } from "date-fns";
import { animate, AnimatePresence, motion, useInView, useReducedMotion, type AnimationPlaybackControls } from "framer-motion";
import { Moon, RotateCcw, Sun } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, cx, StatusLabel } from "@/app/components/ui/ui";
import { hourLabel, WeekGrid, type OpenHours, type WeekEvent, weekStart } from "./WeekGrid";

/*
 * One day from midnight to midnight. It plays by itself once, then visitors drag the time: bookings
 * keep coming in after the studio closes, and each lands in its calendar.
 */

const DAY = 24 * 60 - 1;
const OPEN = { start: 9, end: 17 };
const week: OpenHours[] = [OPEN, OPEN, OPEN, OPEN, OPEN, null, null];

const already: WeekEvent[] = [
  { id: "k", name: "Chris", day: 0, hour: 9, status: "Upcoming" },
  { id: "i", name: "Joanna", day: 1, hour: 14, status: "Upcoming" },
  { id: "d", name: "James", day: 3, hour: 10, status: "Upcoming" },
  { id: "a", name: "Hannah", day: 4, hour: 12, status: "Upcoming" },
];

/** at: the minute of the day the customer books. The rest is the slot they pick. */
const incoming: (WeekEvent & { at: number })[] = [
  { id: "1", at: 7 * 60 + 40, name: "Nathan", day: 2, hour: 10, status: "Pending" },
  { id: "2", at: 12 * 60 + 15, name: "Emma", day: 1, hour: 11, status: "Pending" },
  { id: "3", at: 19 * 60 + 20, name: "Peter", day: 3, hour: 15, status: "Pending" },
  { id: "4", at: 21 * 60 + 5, name: "Sophie", day: 4, hour: 9, status: "Pending" },
  { id: "5", at: 23 * 60 + 40, name: "Mary", day: 0, hour: 11, status: "Pending" },
];

const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const isOpen = (m: number) => m >= OPEN.start * 60 && m < OPEN.end * 60;
const pct = (m: number) => `${(m / DAY) * 100}%`;

export default function BookingSection({ today }: { today: string }) {
  const [minute, setMinute] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const playing = useRef<AnimationPlaybackControls | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const still = useReducedMotion();

  const play = useCallback(() => {
    playing.current?.stop();
    playing.current = animate(0, DAY, {
      duration: still ? 0 : 10,
      ease: "linear",
      onUpdate: (v) => setMinute(Math.round(v)),
    });
  }, [still]);

  useEffect(() => {
    if (inView) play();
    return () => playing.current?.stop();
  }, [inView, play]);

  const open = isOpen(minute);
  const arrived = incoming.filter((b) => b.at <= minute);
  const afterHours = arrived.filter((b) => !isOpen(b.at)).length;
  const monday = weekStart(today);

  return (
    <section id="booking" className="scroll-mt-14 border-b border-border py-20">
      <div className="mx-auto max-w-6xl px-4 lg:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground lg:text-4xl">
            You close at five. <span className="text-primary">Your bookings don’t.</span>
          </h2>
          <p className="mt-3 text-base text-balance text-muted-foreground lg:text-lg">
            Customers can book at any hour, and every booking goes straight into your built in calendar. Drag the time to see.
          </p>
        </div>

        <div ref={ref} className="mt-12 rounded-xl border border-border bg-surface p-4 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <p className="flex items-center gap-3">
              <span className="font-mono text-3xl font-semibold text-foreground tabular-nums">{clock(minute)}</span>
              <span className={cx("flex items-center gap-1.5 text-sm font-medium", open ? "text-success" : "text-muted-foreground")}>
                {open ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                {open ? "Studio open" : "Studio closed"}
              </span>
            </p>
            <Button size="sm" icon={RotateCcw} onClick={play}>
              Replay
            </Button>
          </div>

          <div className="relative mt-4 h-10">
            <div className="absolute inset-0 overflow-hidden rounded-md border border-border bg-surface-sunken">
              <div
                className="absolute inset-y-0 flex items-center justify-end border-x pr-2 border-primary/40 bg-primary-muted text-xs font-medium text-primary"
                style={{ left: pct(OPEN.start * 60), width: pct((OPEN.end - OPEN.start) * 60) }}
              >
                Open
              </div>
            </div>
            {incoming.map((b) => (
              <span
                key={b.id}
                aria-hidden
                className={cx(
                  "absolute top-1/2 h-2.5 w-2.5 -translate-1/2 rounded-full transition-colors",
                  b.at <= minute ? "bg-warning" : "bg-border"
                )}
                style={{ left: pct(b.at) }}
              />
            ))}
            <input
              type="range"
              min={0}
              max={DAY}
              step={5}
              value={minute}
              aria-label="Time of day"
              aria-valuetext={clock(minute)}
              onChange={(e) => {
                playing.current?.stop();
                setMinute(Number(e.target.value));
              }}
              className="peer absolute inset-y-0 -left-2 h-full w-[calc(100%+1rem)] cursor-ew-resize opacity-0"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute -inset-y-1.5 w-1.5 -translate-x-1/2 rounded-full bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring"
              style={{ left: pct(minute) }}
            />
          </div>
          <div aria-hidden className="mt-2 flex justify-between font-mono text-xs text-muted-foreground">
            {["00:00", "06:00", "12:00", "18:00", "24:00"].map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <div className="order-last flex flex-col lg:order-first">
              <p className="text-sm font-medium text-foreground">New bookings</p>
              <ul className="mt-3 h-64 space-y-2 overflow-hidden lg:h-auto lg:flex-1">
                <AnimatePresence initial={false} mode="popLayout">
                  {[...arrived].reverse().map((b) => (
                    <motion.li
                      key={b.id}
                      layout
                      initial={{ opacity: 0, y: -12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="flex items-center gap-3 rounded-md border border-border bg-surface-raised px-3 py-1.5"
                    >
                      <span className="font-mono text-xs text-muted-foreground">{clock(b.at)}</span>
                      <span className="min-w-0 flex-1 truncate text-sm text-foreground">
                        <span className="font-medium">{b.name}</span>{" "}
                        <span className="text-muted-foreground">
                          {format(addDays(monday, b.day), "EEE")} {hourLabel(b.hour)}
                        </span>
                      </span>
                      <StatusLabel status="Pending" />
                    </motion.li>
                  ))}
                </AnimatePresence>
                {arrived.length === 0 && <li className="py-2 text-sm text-muted-foreground">Nothing yet. The day has just started.</li>}
              </ul>
              <p className={cx("mt-3 text-sm text-muted-foreground", arrived.length === 0 && "invisible")}>
                <span className="font-semibold text-foreground">
                  {afterHours} of {arrived.length}
                </span>{" "}
                came in while the studio was closed.
              </p>
            </div>
            <WeekGrid today={today} from={8} to={18} open={week} events={[...already, ...arrived]} />
          </div>
        </div>
      </div>
    </section>
  );
}
