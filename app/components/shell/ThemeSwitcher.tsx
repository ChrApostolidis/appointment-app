"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useIsClient } from "../ui/dialog";
import { SegmentedControl } from "../ui/extra";
import { cx } from "../ui/ui";

const options = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

type ThemeValue = (typeof options)[number]["value"];

/** Theme Switcher (B7). Compact icon-only version for the top bar, labelled version for the drawer. */
export default function ThemeSwitcher({ compact = false, id }: { compact?: boolean; id: string }) {
  const { theme, setTheme } = useTheme();
  const mounted = useIsClient();
  const value = (mounted ? (theme as ThemeValue | undefined) : undefined) ?? "system";

  if (!compact) {
    return (
      <SegmentedControl<ThemeValue>
        id={id}
        value={value}
        onChange={setTheme}
        options={options.map((o) => ({ ...o }))}
      />
    );
  }

  return (
    <div role="radiogroup" aria-label="Theme" className="inline-flex rounded-lg border border-border bg-surface-sunken p-0.5">
      {options.map((o) => {
        const active = mounted && o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`${o.label} theme`}
            title={`${o.label} theme`}
            onClick={() => setTheme(o.value)}
            className={cx(
              "flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors",
              active
                ? "border border-border bg-button-face text-foreground shadow-[0_2px_0_0_var(--button-lip)]"
                : "border border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            <o.icon className="h-4 w-4" />
          </button>
        );
      })}
    </div>
  );
}
