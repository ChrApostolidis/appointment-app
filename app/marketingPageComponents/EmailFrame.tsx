"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/app/components/ui/ui";

/** Shows one of the real emails, laid out at `width` or wider and scaled down to fit. A picture: no clicks, no focus. */
export function EmailFrame({ html, label, width, className }: { html: string; label: string; width: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(width);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setRoom(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} role="img" aria-label={label} className={cx("relative overflow-hidden bg-[#f3f5f8]", className)}>
      <iframe
        inert
        aria-hidden
        tabIndex={-1}
        sandbox=""
        title={label}
        srcDoc={html}
        className="pointer-events-none absolute top-0 left-0 origin-top-left border-0"
        style={{ width: Math.max(width, room), height: 900, scale: Math.min(1, room / width) }}
      />
    </div>
  );
}
