"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, MapPin } from "lucide-react";
import { useState } from "react";
import { SlotPicker, type SlotDay } from "@/app/components/ui/SlotPicker";
import { Avatar, Button, ButtonLink, StatusLabel } from "@/app/components/ui/ui";
import { demo, type SignedInUser } from "./demo";

const times = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];
// Different hours are taken each day, so switching days visibly changes the grid
const takenFor = (i: number) => new Set(times.filter((_, t) => (t * 3 + i * 5) % 7 < 2));

const large = "[&>span]:h-12 [&>span]:px-6 [&>span]:text-base";

/** Headline next to a working booking card, so visitors can try a booking right away. Nothing is saved. */
export default function HeroSection({ user, days }: { user: SignedInUser | null; days: SlotDay[] }) {
  const [day, setDay] = useState<string | null>(days.find((d) => !d.closed)?.value ?? null);
  const [time, setTime] = useState<string | null>(null);
  const [booked, setBooked] = useState(false);

  return (
    <section className="relative overflow-hidden border-b border-border">
      {/* Faint dots that fade out towards the edges */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)] opacity-70"
        style={{ backgroundImage: "radial-gradient(var(--border) 1px, transparent 1px)", backgroundSize: "22px 22px" }}
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 lg:min-h-[calc(100vh-3.5rem)] lg:grid-cols-[1.1fr_1fr] lg:px-6">
        <div className="text-center">
          {user && (
            <p className="mb-7 inline-flex items-center rounded-full border border-primary/25 bg-primary-muted px-4 py-1.5 text-sm font-medium text-primary">
              Welcome back, {user.name}
            </p>
          )}
          <h1 className="text-5xl leading-[1.05] font-semibold tracking-tight text-foreground md:text-7xl">
            Connect.
            <motion.span
              animate={{ y: [3, -3, 3] }}
              transition={{ duration: 4, ease: "easeInOut", repeat: Infinity }}
              className="block text-primary"
            >
              Book.
            </motion.span>
            Get it done.
          </h1>
          <p className="mx-auto mt-6 max-w-lg text-lg text-muted-foreground md:text-xl">
            Find professionals, from doctors to developers, and book a time that fits your day. All in one place.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink
              href={user ? user.home : "/authPage"}
              variant="primary"
              className={large}
              trailing={<ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />}
            >
              {user ? "Continue to the app" : "Get started free"}
            </ButtonLink>
            <ButtonLink href="#how-it-works" className={large}>
              See how it works
            </ButtonLink>
          </div>
        </div>

        <div className="relative w-full max-w-md justify-self-center text-left lg:justify-self-end">
          <div aria-hidden className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-xl border border-border bg-surface-sunken" />
          <div className="relative rounded-xl border border-border bg-surface-raised">
            <div className="flex items-center gap-3 border-b border-border p-4">
              <Avatar name={demo.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">{demo.name}</p>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  {demo.category} <span aria-hidden>·</span> <MapPin className="h-3 w-3" /> {demo.location}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-foreground">{demo.service}</p>
                <p className="text-xs text-muted-foreground">1 hour · €{demo.price}</p>
              </div>
            </div>

            <div className="p-4 sm:min-h-[17.75rem]">
              <AnimatePresence mode="wait" initial={false}>
                {booked ? (
                  <motion.div
                    key="done"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="rounded-md border border-border bg-surface-sunken p-4">
                      <StatusLabel status="Pending" />
                      <p className="mt-2 text-lg font-semibold text-foreground">
                        {day} at {time}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        That is all it takes. In the app the slot is now yours, and the provider confirms it.
                      </p>
                    </div>
                    <ButtonLink href={user ? user.home : "/authPage"} variant="primary" className="mt-5 w-full">
                      {user ? "Continue to the app" : "Create an account to book for real"}
                    </ButtonLink>
                    <Button
                      className="mt-3 w-full"
                      onClick={() => {
                        setBooked(false);
                        setTime(null);
                      }}
                    >
                      Try another time
                    </Button>
                  </motion.div>
                ) : (
                  <motion.div key="pick" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                    <SlotPicker
                      days={days}
                      times={times}
                      taken={takenFor(days.findIndex((d) => d.value === day))}
                      day={day}
                      time={time}
                      onDay={(d) => {
                        setDay(d);
                        setTime(null);
                      }}
                      onTime={setTime}
                    />
                    <Button variant="primary" disabled={!time} className="mt-5 w-full" onClick={() => setBooked(true)}>
                      {time ? `Book ${day} at ${time}` : "Pick a time to try it"}
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
