"use client";

import { CalendarCheck2, CalendarSync, CalendarX2, type LucideIcon, PartyPopper } from "lucide-react";
import { useState } from "react";
import { cx } from "@/app/components/ui/ui";
import { EmailFrame } from "./EmailFrame";
import type { DemoEmail, EmailKey } from "./demoEmails";

/** A small inbox with the emails a customer gets. Pick one and the real email opens next to it. */

const look: Record<EmailKey, { icon: LucideIcon; tone: string }> = {
  booked: { icon: CalendarCheck2, tone: "text-primary" },
  rescheduled: { icon: CalendarSync, tone: "text-warning" },
  cancelled: { icon: CalendarX2, tone: "text-danger" },
  welcome: { icon: PartyPopper, tone: "text-success" },
};

export default function EmailsSection({ emails }: { emails: DemoEmail[] }) {
  const [openKey, setOpenKey] = useState<EmailKey>("booked");
  const open = emails.find((e) => e.key === openKey)!;

  return (
    <section id="emails" className="scroll-mt-14 border-b border-border py-20">
      <div className="mx-auto max-w-6xl px-4 lg:px-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground lg:text-4xl">
            Your booking, <span className="text-primary">always in your inbox</span>
          </h2>
          <p className="mt-3 text-base text-muted-foreground lg:text-lg">
            Customers get an email with all the details when they book, when they pick a new time, and when a booking isn’t
            confirmed in time.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-xl border border-border bg-surface lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="border-b border-border lg:border-r lg:border-b-0">
            <p className="border-b border-border px-5 py-3 text-sm font-medium text-foreground">Inbox</p>
            <ul>
              {emails.map((e) => {
                const { icon: Icon, tone } = look[e.key];
                const on = e.key === openKey;
                return (
                  <li key={e.key} className="border-b border-border-muted last:border-b-0 lg:last:border-b">
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setOpenKey(e.key)}
                      className={cx(
                        "flex w-full cursor-pointer gap-3 px-5 py-4 text-left transition-colors",
                        on ? "bg-primary-muted" : "hover:bg-surface-sunken"
                      )}
                    >
                      <Icon className={cx("mt-0.5 h-5 w-5 shrink-0", tone)} />
                      <span className="min-w-0 flex-1">
                        <span className="flex justify-between gap-3 text-xs text-muted-foreground">
                          AppointMe <span>{e.time}</span>
                        </span>
                        <span className="mt-0.5 block text-sm font-medium text-foreground">{e.subject}</span>
                        <span className="mt-0.5 block truncate text-sm text-muted-foreground">{e.preview}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          <EmailFrame key={open.key} html={open.html} label={`The email: ${open.subject}`} width={600} className="h-96 lg:h-[31rem]" />
        </div>
      </div>
    </section>
  );
}
