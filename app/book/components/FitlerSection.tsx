"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState, useSyncExternalStore } from "react";
import { cx } from "@/app/components/ui/ui";

const DESKTOP = "(min-width: 1024px)";
const subscribe = (onChange: () => void) => {
  const mq = window.matchMedia(DESKTOP);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

/** A collapsible titled group inside the filter panel. Open by default on desktop, closed on smaller screens until the user opens it. */
export default function FilterSection({
  title,
  children,
  scrollable,
  defaultOpen = true,
}: {
  title: string;
  children: React.ReactNode;
  scrollable?: boolean;
  defaultOpen?: boolean;
}) {
  const isDesktop = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(DESKTOP).matches,
    () => true
  );
  const [userOpen, setUserOpen] = useState<boolean | null>(null);
  const isOpen = userOpen ?? (defaultOpen && isDesktop);
  const id = useId();

  return (
    <div className="border-b border-border last:border-b-0">
      <button
        type="button"
        onClick={() => setUserOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls={id}
        className="flex h-10 w-full cursor-pointer items-center justify-between px-4 text-left text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
      >
        {title}
        <ChevronDown
          className={cx(
            "h-4 w-4 text-subtle transition-transform duration-150",
            isOpen && "rotate-180"
          )}
        />
      </button>
      {isOpen && (
        <div
          id={id}
          className={cx("p-1.5", scrollable && "max-h-80 overflow-y-auto")}
        >
          {children}
        </div>
      )}
    </div>
  );
}
