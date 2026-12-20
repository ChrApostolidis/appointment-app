"use client";

import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/app/components/ui/ui";
import { AppScreen, type ScreenKey } from "./AppScreen";
import { demo, type DemoDays } from "./demo";

/*
 * The main features, told in the order they happen: one booking from the provider's hours to their
 * calendar. On large screens the app window stays in place while the steps scroll past it.
 */

type StoryStep = { key: ScreenKey; who: string; title: string; text: string };

const story: StoryStep[] = [
  { key: "hours", who: "Provider", title: `${demo.name} sets its hours`, text: "It adds its availability once. Customers can only book when it is open." },
  { key: "discover", who: "Customer", title: "Mary discovers the studio", text: "She browses photographers, sees the next free time, and books a portrait session at 11:00." },
  { key: "appointments", who: "Customer", title: "It is in her appointments", text: "The booking is confirmed, so it turns Upcoming. She can still move it to another time." },
  { key: "calendar", who: "Provider", title: "And in the studio’s calendar", text: "The same booking shows up in the built in calendar, next to every other customer." },
];

function Step({ step, index, on, onEnter, data }: { step: StoryStep; index: number; on: boolean; onEnter: (i: number) => void; data: DemoDays }) {
  const ref = useRef<HTMLLIElement>(null);
  const centred = useInView(ref, { margin: "-50% 0px -50% 0px" });
  useEffect(() => {
    if (centred) onEnter(index);
  }, [centred, index, onEnter]);

  return (
    <li ref={ref} className="relative pb-14 pl-10 last:pb-0 lg:flex lg:min-h-[60vh] lg:flex-col lg:justify-center lg:pb-0">
      <span
        className={cx(
          "absolute top-0 left-0 z-10 flex h-7 w-7 items-center justify-center rounded-md text-sm font-semibold transition-colors duration-300 lg:top-1/2 lg:-translate-y-1/2",
          on ? "bg-primary text-primary-foreground" : "border border-border bg-surface text-muted-foreground"
        )}
      >
        {index + 1}
      </span>
      <div className={cx("transition-opacity duration-300", !on && "lg:opacity-45")}>
        <p className="text-sm font-medium text-primary">{step.who}</p>
        <h3 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{step.title}</h3>
        <p className="mt-2 max-w-sm text-muted-foreground">{step.text}</p>
      </div>
      <AppScreen screen={step.key} {...data} className="mt-5 h-80 lg:hidden" />
    </li>
  );
}

export default function FeaturesSection(data: DemoDays) {
  const [active, setActive] = useState(0);

  return (
    <section id="how-it-works" className="scroll-mt-14 border-b border-border pt-20 pb-20 lg:pb-0">
      <div className="mx-auto max-w-6xl px-4 lg:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground lg:text-4xl">
            Here’s what AppointMe <span className="text-primary">can do for you</span>
          </h2>
          <p className="mt-3 text-base text-balance text-muted-foreground lg:text-lg">
            Find the services you need, and schedule and manage all your appointments in one place.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-12 lg:mt-0 lg:grid-cols-[minmax(0,2fr)_minmax(0,3.4fr)]">
          <ol className="relative">
            <span aria-hidden className="absolute inset-y-0 left-3.5 w-px bg-border lg:inset-y-[30vh]" />
            {story.map((s, i) => (
              <Step key={s.key} step={s} index={i} on={i === active} onEnter={setActive} data={data} />
            ))}
          </ol>

          <div className="hidden lg:block">
            <div className="sticky top-14 flex h-[calc(100vh-3.5rem)] items-center">
              <div className="relative h-[30rem] w-full">
                <div aria-hidden className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-xl border border-border bg-surface-sunken" />
                {story.map((s, i) => (
                  <motion.div
                    key={s.key}
                    aria-hidden={i !== active}
                    initial={false}
                    animate={{ opacity: i === active ? 1 : 0, y: i === active ? 0 : i < active ? -16 : 16 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0"
                  >
                    <AppScreen screen={s.key} {...data} className="h-full" />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
