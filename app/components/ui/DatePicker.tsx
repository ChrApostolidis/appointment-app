"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { focusTrigger, useDismiss } from "./Menu";
import { Button, ButtonProps, cx } from "./ui";

/** "YYYY-MM-DD" in local time, so the date never shifts a day across time zones. */
export function toISODate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function fromISODate(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/**
 * A button that opens the app calendar in a popover under it.
 * The value is a "YYYY-MM-DD" string (or null), like a native date input's value.
 * An outside click or Escape closes it; picking a day closes it and puts focus back on the button.
 */
export function DatePicker({
  value,
  onChange,
  minDate,
  label,
  placeholder = "Pick a date",
  size = "sm",
  align = "left",
  "aria-label": ariaLabel,
}: {
  value: string | null;
  onChange: (value: string | null) => void;
  /** Days before this are disabled. */
  minDate?: Date;
  /** Shown before the value on the button, e.g. "Preferred date: Wed, Dec 16, 2026". */
  label?: string;
  placeholder?: string;
  size?: ButtonProps["size"];
  align?: "left" | "right";
  "aria-label"?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  const selected = value ? fromISODate(value) : undefined;
  // A fixed locale, so the server and a non-English browser render the same text (no hydration mismatch).
  const text = selected
    ? selected.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
    : placeholder;

  return (
    <div ref={ref} className="relative">
      <Button
        size={size}
        icon={CalendarDays}
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        trailing={
          <ChevronDown
            className={cx("ml-auto h-3.5 w-3.5 text-muted-foreground transition-transform duration-150", open && "rotate-180")}
          />
        }
      >
        <span className="whitespace-nowrap">
          {label && <span className="text-muted-foreground">{label}: </span>}
          {text}
        </span>
      </Button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={ariaLabel ?? label ?? "Choose a date"}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -2, scale: 0.98, transition: { duration: 0.08 } }}
            transition={{ duration: 0.12, ease: [0.2, 0.9, 0.3, 1] }}
            style={{ transformOrigin: align === "left" ? "top left" : "top right" }}
            className={cx(
              "absolute top-full z-40 mt-1.5 rounded-md border border-border bg-surface-raised",
              "shadow-[0_2px_0_0_var(--shadow-hard)]",
              align === "left" ? "left-0" : "right-0"
            )}
          >
            <Calendar
              mode="single"
              selected={selected}
              defaultMonth={selected ?? minDate}
              onSelect={(d) => {
                onChange(d ? toISODate(d) : null);
                setOpen(false);
                focusTrigger(ref.current);
              }}
              disabled={minDate ? { before: minDate } : undefined}
              className="bg-transparent text-foreground"
              autoFocus
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
