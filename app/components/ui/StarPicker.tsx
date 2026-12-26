"use client";

import { Star } from "lucide-react";
import { KeyboardEvent, useId, useRef, useState } from "react";
import { MAX_STARS, MIN_STARS } from "@/app/(app)/ratings/schema";
import { cx } from "./ui";

const STARS = Array.from({ length: MAX_STARS - MIN_STARS + 1 }, (_, i) => MIN_STARS + i);

/** A radio group of stars. `value` 0 means none chosen yet. */
export function StarPicker({
  value,
  onChange,
  label,
  autoFocus,
}: {
  value: number;
  onChange: (stars: number) => void;
  label: string;
  /** Takes focus when the dialog around it opens. */
  autoFocus?: boolean;
}) {
  const name = useId();
  const inputs = useRef(new Map<number, HTMLInputElement>());
  const [hovered, setHovered] = useState(0);
  const shown = hovered || value;

  const choose = (stars: number) => {
    setHovered(0);
    onChange(stars);
  };

  // Native radios handle the arrow keys, but not Home and End.
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const stars = e.key === "Home" ? MIN_STARS : MAX_STARS;
    choose(stars);
    inputs.current.get(stars)?.focus();
  };

  return (
    // A dialog focuses its first input, which may not be the chosen star. So the group takes
    // the focus and passes it on.
    <fieldset
      data-autofocus={autoFocus || undefined}
      tabIndex={autoFocus ? -1 : undefined}
      onFocus={(e) => {
        if (e.target === e.currentTarget) inputs.current.get(value || MIN_STARS)?.focus();
      }}
      className="outline-none"
    >
      <legend className="mb-1.5 text-sm font-medium text-foreground">{label}</legend>
      <div className="flex w-fit" onPointerLeave={() => setHovered(0)}>
        {STARS.map((stars) => (
          <label
            key={stars}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(stars)}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary"
          >
            <input
              ref={(el) => {
                if (el) inputs.current.set(stars, el);
                else inputs.current.delete(stars);
              }}
              type="radio"
              name={name}
              value={stars}
              checked={value === stars}
              onChange={() => choose(stars)}
              onKeyDown={onKeyDown}
              aria-label={`${stars} ${stars === 1 ? "star" : "stars"}`}
              className="sr-only"
            />
            <Star
              className={cx(
                "h-8 w-8 transition-colors duration-100",
                stars <= shown ? "text-warning" : "text-border"
              )}
              fill="currentColor"
              strokeWidth={0}
              aria-hidden
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
