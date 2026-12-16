"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, LucideIcon, MoreHorizontal, Search } from "lucide-react";
import { ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Button, ButtonProps, cx } from "./ui";

/** The trigger: the first focusable element in the wrapper that is not inside the open menu. */
export function focusTrigger(wrapper: HTMLElement | null) {
  const candidates = wrapper?.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])') ?? [];
  Array.from(candidates)
    .find((el) => !el.closest('[role="menu"]'))
    ?.focus();
}

/** The enabled items of an open ActionMenu. */
function menuItems(wrapper: HTMLElement | null) {
  return Array.from(
    wrapper?.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitem"]:not([disabled])') ?? []
  );
}

/*
 * Shared overlay: opens under the trigger, hard offset shadow.
 * An outside click closes it; Escape closes it and puts focus back on the trigger.
 * Escape is caught first (capture phase) so it closes only the menu, not a Modal around it.
 */
export function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  }, [close]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) closeRef.current();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      closeRef.current();
      focusTrigger(ref.current);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open]);
  return ref;
}

function MenuSurface({
  open,
  align = "left",
  className,
  children,
}: {
  open: boolean;
  align?: "left" | "right";
  className?: string;
  children: ReactNode;
}) {
  const surfaceRef = useRef<HTMLDivElement>(null);

  // Opens upward when the list would run past the bottom of the screen and there is more room above.
  useLayoutEffect(() => {
    const el = surfaceRef.current;
    const anchor = el?.offsetParent;
    if (!open || !el || !anchor) return;
    const box = anchor.getBoundingClientRect();
    const below = window.innerHeight - box.bottom;
    if (el.offsetHeight + 12 > below && box.top > below) {
      el.style.top = "auto";
      el.style.bottom = "100%";
      el.style.marginTop = "0";
      el.style.marginBottom = "6px";
      el.style.transformOrigin = align === "left" ? "bottom left" : "bottom right";
    }
  }, [open, align]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={surfaceRef}
          role="menu"
          initial={{ opacity: 0, y: -4, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -2, scale: 0.98, transition: { duration: 0.08 } }}
          transition={{ duration: 0.12, ease: [0.2, 0.9, 0.3, 1] }}
          style={{ transformOrigin: align === "left" ? "top left" : "top right" }}
          className={cx(
            "absolute top-full z-40 mt-1.5 min-w-[220px] rounded-md border border-border bg-surface-raised p-1",
            "shadow-[0_2px_0_0_var(--shadow-hard)]",
            align === "left" ? "left-0" : "right-0",
            className
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Dropdown select: optional title, search, check-mark selection,       */
/* optional description line per item                                   */
/* ------------------------------------------------------------------ */

export type Option<T extends string> = { value: T; label: string; description?: string };

/**
 * Controlled (`value` + `onChange`) or uncontrolled (`defaultValue`).
 * With `name`, a hidden input carries the value so a surrounding <form> sees it in FormData.
 */
export function Dropdown<T extends string>({
  label,
  value: controlledValue,
  defaultValue = null,
  options,
  onChange,
  name,
  placeholder,
  disabled,
  invalid,
  id,
  "aria-label": ariaLabel,
  title,
  searchable,
  icon,
  size = "sm",
  joined,
  align,
  fullWidth,
}: {
  label?: string;
  value?: T | null;
  defaultValue?: T | null;
  options: Option<T>[];
  onChange?: (v: T) => void;
  /** Form field name: renders a hidden input with the selected value. */
  name?: string;
  /** Shown in the trigger while nothing is selected. */
  placeholder?: string;
  disabled?: boolean;
  /** Red border, for a field with a validation error. */
  invalid?: boolean;
  id?: string;
  "aria-label"?: string;
  title?: string;
  searchable?: boolean;
  icon?: LucideIcon;
  size?: ButtonProps["size"];
  joined?: ButtonProps["joined"];
  align?: "left" | "right";
  fullWidth?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [innerValue, setInnerValue] = useState<T | null>(defaultValue);
  const ref = useDismiss(open, () => setOpen(false));

  const value = controlledValue !== undefined ? controlledValue : innerValue;

  const filtered = useMemo(
    () => options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase())),
    [options, query]
  );
  const selected = options.find((o) => o.value === value);

  // Reset search and highlight at the moment of opening (not in an effect on `options`,
  // which would reset them on every parent render when options is an inline array).
  const openMenu = () => {
    setQuery("");
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };

  const choose = (v: T) => {
    if (controlledValue === undefined) setInnerValue(v);
    onChange?.(v);
    setOpen(false);
    focusTrigger(ref.current);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !disabled) {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && filtered[active]) {
      e.preventDefault();
      choose(filtered[active].value);
    }
  };

  return (
    <div ref={ref} className={cx("relative", fullWidth && "w-full")} onKeyDown={onKeyDown}>
      {name && <input type="hidden" name={name} value={value ?? ""} disabled={disabled} />}
      <Button
        id={id}
        size={size}
        icon={icon}
        joined={joined}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openMenu())}
        className={cx(fullWidth && "w-full", invalid && "[&>span]:border-danger")}
        trailing={
          <ChevronDown
            className={cx("ml-auto h-3.5 w-3.5 text-muted-foreground transition-transform duration-150", open && "rotate-180")}
          />
        }
      >
        {selected ? (
          <span className="truncate">{label ? `${label}: ${selected.label}` : selected.label}</span>
        ) : label ? (
          <span className="truncate">{label}</span>
        ) : (
          placeholder && <span className="truncate text-muted-foreground">{placeholder}</span>
        )}
      </Button>

      <MenuSurface open={open} align={align} className={fullWidth ? "w-full" : undefined}>
        {title && <div className="px-2 pt-1.5 pb-1 text-xs font-medium text-muted-foreground">{title}</div>}
        {searchable && (
          <div className="relative mb-1 px-1 pt-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 mt-0.5 h-3.5 w-3.5 -translate-y-1/2 text-subtle" />
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              placeholder="Search…"
              className="h-8 w-full rounded-md border border-primary bg-surface-sunken pr-2 pl-8 text-sm text-foreground outline-none placeholder:text-subtle focus:shadow-[0_0_0_2px_color-mix(in_srgb,var(--primary)_30%,transparent)]"
            />
          </div>
        )}
        <div className="max-h-72 overflow-y-auto">
          {filtered.length === 0 && <div className="px-2 py-3 text-center text-sm text-muted-foreground">No matches</div>}
          {filtered.map((o, i) => {
            const isSelected = o.value === value;
            return (
              <button
                key={o.value}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(o.value)}
                className={cx(
                  "flex w-full cursor-pointer items-start gap-2 rounded-[5px] px-2 py-1.5 text-left text-sm text-foreground",
                  i === active && "bg-surface-hover"
                )}
              >
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                  {isSelected && <Check className="h-4 w-4 text-primary" />}
                </span>
                <span className="min-w-0">
                  <span className="block truncate">{o.label}</span>
                  {o.description && <span className="block text-xs text-muted-foreground">{o.description}</span>}
                </span>
              </button>
            );
          })}
        </div>
      </MenuSurface>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Action menu: "…" button with icon items, dividers and danger items   */
/* ------------------------------------------------------------------ */

export type Action =
  | { type: "divider" }
  | {
      type?: "item";
      label: string;
      icon?: LucideIcon;
      onSelect: () => void;
      danger?: boolean;
      disabled?: boolean;
    };

export function ActionMenu({
  actions,
  label = "More actions",
  trigger,
  align = "right",
}: {
  actions: Action[];
  label?: string;
  trigger?: (props: { onClick: () => void; open: boolean }) => ReactNode;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));

  // Focus the first item once the menu has rendered
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => menuItems(ref.current)[0]?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open, ref]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    e.preventDefault();
    const list = menuItems(ref.current);
    if (list.length === 0) return;
    const at = list.indexOf(document.activeElement as HTMLElement);
    const next = e.key === "ArrowDown" ? (at + 1) % list.length : (at - 1 + list.length) % list.length;
    list[next].focus();
  };

  return (
    <div ref={ref} className="relative" onKeyDown={onKeyDown}>
      {trigger ? (
        trigger({ onClick: () => setOpen((o) => !o), open })
      ) : (
        <Button
          variant="transparent"
          size="sm"
          iconOnly
          icon={MoreHorizontal}
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        />
      )}
      <MenuSurface open={open} align={align} className="min-w-[200px]">
        {actions.map((a, i) =>
          a.type === "divider" ? (
            <div key={i} className="my-1 h-px bg-border-muted" />
          ) : (
            <button
              key={a.label}
              type="button"
              role="menuitem"
              disabled={a.disabled}
              onClick={() => {
                setOpen(false);
                focusTrigger(ref.current);
                a.onSelect();
              }}
              className={cx(
                "flex h-8 w-full cursor-pointer items-center gap-2 rounded-[5px] px-2 text-left text-sm outline-none",
                "disabled:cursor-not-allowed disabled:opacity-40",
                a.danger
                  ? "text-danger hover:bg-danger/10 focus:bg-danger/10"
                  : "text-foreground hover:bg-surface-hover focus:bg-surface-hover"
              )}
            >
              {a.icon && <a.icon className="h-4 w-4 opacity-80" />}
              {a.label}
            </button>
          )
        )}
      </MenuSurface>
    </div>
  );
}
