"use client";

import { useId, useRef } from "react";
import { motion } from "framer-motion";
import { cx, InfoTip } from "@/app/components/ui/ui";

type RoleValue = "user" | "provider";

interface RolePickProps {
  value?: RoleValue;
  onChange?: (role: RoleValue) => void;
}

const options: { value: RoleValue; label: string }[] = [
  { value: "user", label: "Customer" },
  { value: "provider", label: "Provider" },
];

/** "I am a" label with an info tip, then a full-width Customer / Provider segmented choice. */
export function RolePick({ value, onChange }: RolePickProps) {
  const labelId = useId();
  const layoutId = `seg-role-${useId()}`;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (i: number) => {
    const next = options[(i + options.length) % options.length];
    onChange?.(next.value);
    refs.current[(i + options.length) % options.length]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      select(i + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      select(i - 1);
    }
  };

  // Roving tabindex: the checked option is the tab stop (first one if none is checked).
  const checkedIndex = options.findIndex((o) => o.value === value);
  const tabStop = checkedIndex === -1 ? 0 : checkedIndex;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        <span id={labelId} className="text-sm font-medium text-foreground">
          I am a
        </span>
        <InfoTip label="About the roles">
          <span className="block">
            Customer: book appointments with providers.
          </span>
          <span className="block">
            Provider: offer your services and take bookings.
          </span>
        </InfoTip>
      </div>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        className="flex w-full rounded-lg border border-border bg-surface-sunken p-0.5"
      >
        {options.map((o, i) => {
          const active = o.value === value;
          return (
            <button
              key={o.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={i === tabStop ? 0 : -1}
              onClick={() => onChange?.(o.value)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={cx(
                "relative flex h-8 flex-1 cursor-pointer items-center justify-center rounded-md px-3 text-sm font-medium transition-colors outline-none",
                "focus-visible:ring-2 focus-visible:ring-primary/40",
                active
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active && (
                <motion.span
                  layoutId={layoutId}
                  transition={{ type: "spring", stiffness: 600, damping: 40 }}
                  className="absolute inset-0 rounded-md border border-border bg-button-face shadow-[0_2px_0_0_var(--button-lip)]"
                />
              )}
              <span className="relative">{o.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
