"use client";

import { motion, useInView } from "framer-motion";
import { Check, Circle, Hand } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SegmentedControl } from "@/app/components/ui/extra";
import { cx } from "@/app/components/ui/ui";

/*
 * The jobs behind one booking, by hand and with the app. It flips by itself the first time it is seen,
 * then visitors can switch back and forth.
 */

type Way = "hand" | "app";

const jobs = [
  { job: "Find a time that suits you both", app: "Customers pick a free time" },
  { job: "Check it doesn’t clash", app: "Taken times can’t be picked" },
  { job: "Write it in the calendar", app: "It shows up there right away" },
  { job: "Send the details", app: "The customer gets them by email" },
  { job: "Tell them when something changes", app: "They get an email for that too" },
  { job: "Mark it as done", app: "Completed once its time comes" },
  { job: "Add up what you earned", app: "Your dashboard keeps the total" },
];

export default function AutomationSection() {
  const [way, setWay] = useState<Way>("hand");
  const ref = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const on = way === "app";

  useEffect(() => {
    if (!inView) return;
    const t = setTimeout(() => {
      if (!touched.current) setWay("app");
    }, 1400);
    return () => clearTimeout(t);
  }, [inView]);

  return (
    <section id="automation" className="scroll-mt-14 border-b border-border py-20">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-12 px-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:px-6">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-balance text-foreground lg:text-4xl">
            Eight small jobs for every booking. <span className="text-primary">Keep one.</span>
          </h2>
          <p className="mt-4 max-w-md text-muted-foreground lg:text-lg">
            You say yes to the booking. AppointMe does the rest, the same way every time.
          </p>
          <div className="mt-8 max-w-xs">
            <SegmentedControl<Way>
              id="automation-way"
              value={way}
              onChange={(v) => {
                touched.current = true;
                setWay(v);
              }}
              options={[
                { value: "hand", label: "By hand" },
                { value: "app", label: "With AppointMe" },
              ]}
            />
          </div>
          <p className="mt-6 flex items-baseline gap-3" aria-live="polite">
            <motion.span
              key={way}
              initial={{ opacity: 0, y: on ? -14 : 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: on ? 0.5 : 0 }}
              className={cx("w-12 text-6xl font-semibold tabular-nums", on ? "text-primary" : "text-foreground")}
            >
              {on ? 1 : jobs.length + 1}
            </motion.span>
            <span className="text-muted-foreground">{on ? "job left for you" : "jobs for you"}</span>
          </p>
        </div>

        <div ref={ref} className="rounded-xl border border-border bg-surface">
          <ul>
            {jobs.map(({ job, app }, i) => {
              const delay = { transitionDelay: on ? `${i * 70}ms` : "0ms" };
              return (
                <li key={job} className="flex items-start gap-3 border-b border-border-muted px-4 py-3 sm:items-center sm:px-5">
                  <span className="relative mt-0.5 h-5 w-5 shrink-0 sm:mt-0">
                    <Circle style={delay} className={cx("absolute inset-0 h-5 w-5 text-subtle transition-opacity duration-300", on && "opacity-0")} />
                    <Check style={delay} className={cx("absolute inset-0 h-5 w-5 text-success transition-opacity duration-300", !on && "opacity-0")} />
                  </span>
                  <div className="grid min-w-0 flex-1 gap-x-4 sm:grid-cols-2 sm:items-center">
                    <span
                      style={delay}
                      className={cx(
                        "text-sm transition-colors duration-300",
                        on ? "text-muted-foreground line-through decoration-subtle" : "font-medium text-foreground"
                      )}
                    >
                      {job}
                    </span>
                    <span
                      aria-hidden={!on}
                      style={delay}
                      className={cx(
                        "text-sm text-foreground transition-[opacity,translate] duration-300",
                        !on && "-translate-x-2 opacity-0"
                      )}
                    >
                      {app}
                    </span>
                  </div>
                </li>
              );
            })}
            <li
              className={cx(
                "flex items-center gap-3 rounded-b-xl px-4 py-4 transition-colors duration-500 sm:px-5",
                on && "bg-primary-muted"
              )}
            >
              <Hand className={cx("h-5 w-5 shrink-0 transition-colors duration-500", on ? "text-primary" : "text-subtle")} />
              <span className="text-sm font-medium text-foreground">Say yes to the booking</span>
              <span className={cx("ml-auto text-sm font-medium text-primary transition-opacity duration-500", !on && "opacity-0")}>
                This one is yours
              </span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
