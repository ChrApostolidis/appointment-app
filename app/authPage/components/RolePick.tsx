"use client";

import { Briefcase, User } from "lucide-react";
import { cx } from "@/app/components/ui/ui";

interface RolePickProps {
  value?: "user" | "provider";
  onChange?: (role: "user" | "provider") => void;
}

const options = [
  { value: "user", label: "Customer", description: "Book appointments", icon: User },
  { value: "provider", label: "Provider", description: "Offer your services", icon: Briefcase },
] as const;

/** Two radio cards: customer or provider. */
export function RolePick({ value, onChange }: RolePickProps) {
  return (
    <div role="radiogroup" aria-label="I am a" className="grid grid-cols-2 gap-2">
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange?.(o.value)}
            className={cx(
              "flex cursor-pointer flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors outline-none",
              "focus-visible:ring-2 focus-visible:ring-primary/40",
              active
                ? "border-primary bg-primary-muted"
                : "border-border bg-surface-sunken hover:border-border-muted"
            )}
          >
            <o.icon className={cx("h-4 w-4", active ? "text-primary" : "text-subtle")} />
            <span className="text-sm font-medium text-foreground">{o.label}</span>
            <span className="text-xs text-muted-foreground">{o.description}</span>
          </button>
        );
      })}
    </div>
  );
}
