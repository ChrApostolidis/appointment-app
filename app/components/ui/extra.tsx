"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  ImageIcon,
  Info,
  LucideIcon,
  Star,
  UploadCloud,
  X,
} from "lucide-react";
import { forwardRef, InputHTMLAttributes, ReactNode, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useDialog, useIsClient } from "./dialog";
import { Button, cx, InfoTip, Input } from "./ui";

/* ---------------- Form pieces ---------------- */

export function Field({
  label,
  help,
  error,
  info,
  htmlFor,
  children,
}: {
  label: string;
  help?: string;
  error?: string;
  info?: ReactNode;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx("space-y-1.5", error && "[&_input]:border-danger [&_textarea]:border-danger")}>
      <div className="flex items-center gap-1.5">
        <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
          {label}
        </label>
        {info && <InfoTip label={`About ${label}`}>{info}</InfoTip>}
      </div>
      {children}
      {error ? (
        <p className="flex items-center gap-1.5 text-xs font-medium text-danger">
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </p>
      ) : (
        help && <p className="text-xs text-muted-foreground">{help}</p>
      )}
    </div>
  );
}

/** Takes every input prop except `type` (name, value, onChange, register(...) etc.). */
export const PasswordInput = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "type">>(
  function PasswordInput({ className, ...rest }, ref) {
    const [show, setShow] = useState(false);
    return (
      <div className="relative">
        <Input ref={ref} {...rest} type={show ? "text" : "password"} className={cx("pr-10", className)} />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-1 text-subtle hover:text-foreground"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    );
  }
);

export function Checkbox({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <label className={cx("flex cursor-pointer items-start gap-2.5", disabled && "cursor-not-allowed opacity-50")}>
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx(
          "mt-0.5 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border transition-colors duration-100",
          checked ? "border-primary-lip/40 bg-primary text-primary-foreground" : "border-border bg-surface-sunken"
        )}
      >
        <AnimatePresence>
          {checked && (
            <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.12 }}>
              <Check className="h-3 w-3" strokeWidth={3.5} />
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <span>
        <span className="block text-sm text-foreground">{label}</span>
        {description && <span className="block text-xs text-muted-foreground">{description}</span>}
      </span>
    </label>
  );
}

export function Radio({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  description?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5">
      <button
        type="button"
        role="radio"
        aria-checked={checked}
        onClick={onChange}
        className={cx(
          "mt-0.5 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors",
          checked ? "border-primary bg-primary" : "border-border bg-surface-sunken"
        )}
      >
        {checked && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />}
      </button>
      <span>
        <span className="block text-sm text-foreground">{label}</span>
        {description && <span className="block text-xs text-muted-foreground">{description}</span>}
      </span>
    </label>
  );
}

/** Pill-in-a-track switcher; the active item is a raised face that slides. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  id,
}: {
  options: { value: T; label: string; icon?: LucideIcon }[];
  value: T;
  onChange: (v: T) => void;
  id: string;
}) {
  return (
    <div className="inline-flex rounded-lg border border-border bg-surface-sunken p-0.5" role="radiogroup">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cx(
              "relative flex h-8 cursor-pointer items-center gap-1.5 px-3 text-sm font-medium transition-colors",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {active && (
              <motion.span
                layoutId={`seg-${id}`}
                transition={{ type: "spring", stiffness: 600, damping: 40 }}
                className="absolute inset-0 rounded-md border border-border bg-button-face shadow-[0_2px_0_0_var(--button-lip)]"
              />
            )}
            <span className="relative flex items-center gap-1.5">
              {o.icon && <o.icon className="h-4 w-4" />}
              {o.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * One box per digit; typing moves on, a pasted code fills the following boxes.
 * `onChange` gets the code so far; `onComplete` fires when every box is filled.
 * `mask` hides the digits (passcodes).
 */
export function PinInput({
  length = 4,
  onChange,
  onComplete,
  mask,
  className,
}: {
  length?: number;
  onChange?: (code: string) => void;
  onComplete?: (code: string) => void;
  mask?: boolean;
  className?: string;
}) {
  const [values, setValues] = useState<string[]>(() => Array(length).fill(""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const update = (next: string[]) => {
    setValues(next);
    const code = next.join("");
    onChange?.(code);
    if (next.every(Boolean)) onComplete?.(code);
  };

  return (
    <div className={cx("flex gap-2", className)}>
      {values.map((v, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={v}
          type={mask ? "password" : "text"}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={length}
          aria-label={`Digit ${i + 1}`}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            // One typed digit, or a pasted code spread over the following boxes
            const typed = e.target.value.replace(/\D/g, "");
            const digits = typed.length > 1 && v ? typed.replace(v, "") || typed.slice(-1) : typed;
            if (!digits) {
              update(values.map((x, j) => (j === i ? "" : x)));
              return;
            }
            update(values.map((x, j) => (j >= i && j < i + digits.length ? digits[j - i] : x)));
            refs.current[Math.min(i + digits.length, length - 1)]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !values[i] && i > 0) refs.current[i - 1]?.focus();
            else if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
            else if (e.key === "ArrowRight" && i < length - 1) refs.current[i + 1]?.focus();
          }}
          className={cx(
            "h-12 w-11 rounded-lg border bg-surface-sunken text-center text-lg font-medium text-foreground outline-none transition-[border-color,box-shadow,transform] duration-100",
            "shadow-[inset_0_1px_0_0_var(--shadow-hard)] focus:-translate-y-px focus:border-primary focus:shadow-[0_0_0_2px_color-mix(in_srgb,var(--primary)_30%,transparent)]",
            v ? "border-primary/60" : "border-border"
          )}
        />
      ))}
    </div>
  );
}

export function FileUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="w-full">
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />
      <AnimatePresence mode="wait" initial={false}>
        {file ? (
          <motion.div
            key="file"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-3 rounded-md border border-border bg-surface p-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary-muted text-primary">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-foreground">{file.name}</div>
              <div className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(0)} KB · ready to upload</div>
            </div>
            <Button variant="transparent" size="sm" iconOnly icon={X} aria-label="Remove file" onClick={() => setFile(null)} />
          </motion.div>
        ) : (
          <motion.button
            key="drop"
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => input.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              setFile(e.dataTransfer.files?.[0] ?? null);
            }}
            className={cx(
              "flex w-full cursor-pointer flex-col items-center gap-2 rounded-md border border-dashed px-4 py-6 text-center transition-colors",
              drag ? "border-primary bg-primary-muted" : "border-border bg-surface-sunken hover:border-primary/60"
            )}
          >
            <UploadCloud className={cx("h-6 w-6", drag ? "text-primary" : "text-subtle")} />
            <span className="text-sm text-foreground">
              Drop your logo here or <span className="font-medium text-primary">browse</span>
            </span>
            <span className="text-xs text-muted-foreground">PNG or JPG, up to 2 MB</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- Feedback ---------------- */

export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className="inline-block animate-spin rounded-full border-2 border-border border-t-primary"
      style={{ width: size, height: size }}
    />
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("animate-pulse rounded-md bg-surface-hover", className)} />;
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-sunken" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <motion.div className="h-full rounded-full bg-primary" animate={{ width: `${value}%` }} transition={{ type: "spring", stiffness: 200, damping: 30 }} />
    </div>
  );
}

export function CountBadge({ count, dot }: { count?: number; dot?: boolean }) {
  if (dot) return <span className="inline-block h-2 w-2 rounded-full bg-primary" aria-label="Unread" />;
  if (!count) return null;
  return (
    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] leading-none font-semibold text-primary-foreground">
      {count > 9 ? "9+" : count}
    </span>
  );
}

const alertMeta = {
  info: { icon: Info, text: "text-info" },
  success: { icon: CheckCircle2, text: "text-success" },
  warning: { icon: AlertTriangle, text: "text-warning" },
  danger: { icon: AlertCircle, text: "text-danger" },
};

/** Icon in its own darker gutter column, then up to two lines of text. */
export function Alert({
  variant = "info",
  title,
  children,
  onClose,
}: {
  variant?: keyof typeof alertMeta;
  title?: string;
  children: ReactNode;
  onClose?: () => void;
}) {
  const { icon: Icon, text } = alertMeta[variant];
  return (
    <div className="flex overflow-hidden rounded-md border border-border bg-surface">
      <div className={cx("flex w-10 shrink-0 items-center justify-center bg-surface-sunken", text)}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 px-3 py-2.5 text-sm">
        {title && <div className="font-medium text-foreground">{title}</div>}
        <div className="text-muted-foreground">{children}</div>
      </div>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss" className="cursor-pointer self-center p-2.5 text-subtle hover:text-foreground">
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

export function RatingStars({
  value,
  size = 16,
  count,
  hideValue = false,
}: {
  value: number;
  size?: number;
  count?: number;
  /** Stars only, for one person's rating. */
  hideValue?: boolean;
}) {
  const from = count === undefined ? "" : ` from ${count} ${count === 1 ? "rating" : "ratings"}`;
  return (
    <span className="inline-flex items-center gap-1.5" role="img" aria-label={`Rated ${value.toFixed(1)} out of 5${from}`}>
      <span className="flex gap-0.5">
        {Array.from({ length: 5 }, (_, i) => {
          const fill = Math.max(0, Math.min(1, value - i));
          return (
            <span key={i} className="relative" style={{ width: size, height: size }}>
              <Star className="absolute inset-0 text-border" style={{ width: size, height: size }} fill="currentColor" strokeWidth={0} />
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Star className="text-warning" style={{ width: size, height: size }} fill="currentColor" strokeWidth={0} />
              </span>
            </span>
          );
        })}
      </span>
      {!hideValue && <span className="text-sm font-medium text-foreground">{value.toFixed(1)}</span>}
      {count !== undefined && <span className="text-sm text-muted-foreground">({count})</span>}
    </span>
  );
}

/* ---------------- Data display ---------------- */

export function StatCard({
  label,
  value,
  delta,
}: {
  label: string;
  value: string;
  delta?: { value: string; up: boolean };
}) {
  return (
    <div className="rounded-md border border-border bg-surface p-4">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="mt-1 text-2xl font-medium text-foreground">{value}</div>
      {delta && (
        <div className={cx("mt-1 text-xs font-medium", delta.up ? "text-success" : "text-danger")}>
          {delta.up ? "↑" : "↓"} {delta.value} <span className="font-normal text-muted-foreground">vs last month</span>
        </div>
      )}
    </div>
  );
}

/* ---------------- Navigation ---------------- */

export function BurgerButton({ open, onClick }: { open: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={open ? "Close menu" : "Open menu"}
      aria-expanded={open}
      className="group relative inline-flex h-9 w-9 cursor-pointer rounded-lg bg-button-lip"
    >
      <span className="relative flex h-9 w-9 -translate-y-[2px] flex-col items-center justify-center gap-[5px] rounded-lg border border-border bg-button-face transition-transform duration-[120ms] ease-[var(--ease-spring)] group-hover:-translate-y-[3px] group-active:translate-y-0">
        <motion.span animate={open ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }} className="block h-0.5 w-4 rounded-full bg-foreground" />
        <motion.span animate={open ? { opacity: 0, scaleX: 0.3 } : { opacity: 1, scaleX: 1 }} className="block h-0.5 w-4 rounded-full bg-foreground" />
        <motion.span animate={open ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }} className="block h-0.5 w-4 rounded-full bg-foreground" />
      </span>
    </button>
  );
}

export function Stepper({
  steps,
  active,
  onChange,
}: {
  steps: { title: string; text: string }[];
  active: number;
  onChange: (i: number) => void;
}) {
  return (
    <ol className="relative">
      {steps.map((s, i) => {
        const done = i < active;
        const current = i === active;
        return (
          <li key={s.title} className="relative flex gap-3 pb-4 last:pb-0">
            {i < steps.length - 1 && (
              <span className={cx("absolute top-7 bottom-0 left-[11px] w-px", done ? "bg-primary" : "bg-border")} />
            )}
            <button
              type="button"
              onClick={() => onChange(i)}
              className={cx(
                "relative z-10 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border text-xs font-semibold transition-colors",
                done && "border-primary bg-primary text-primary-foreground",
                current && "border-primary bg-primary-muted text-primary",
                !done && !current && "border-border bg-surface text-muted-foreground"
              )}
            >
              {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}
            </button>
            <div className="min-w-0 pt-0.5">
              <button
                type="button"
                onClick={() => onChange(i)}
                className={cx("cursor-pointer text-left text-sm font-medium", current ? "text-foreground" : "text-muted-foreground")}
              >
                {s.title}
              </button>
              <AnimatePresence initial={false}>
                {current && (
                  <motion.p
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden text-sm text-muted-foreground"
                  >
                    <span className="block pt-1">{s.text}</span>
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------- Scheduling ---------------- */

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

/** December 2026, Monday-first. Days before the 12th are in the past. */
export function MiniCalendar({ value, onChange }: { value: number | null; onChange: (d: number) => void }) {
  const [month, setMonth] = useState(0); // demo: only the label changes
  const firstOffset = 1; // 1 Dec 2026 is a Tuesday
  const today = 12;
  const cells = [...Array(firstOffset).fill(null), ...Array.from({ length: 31 }, (_, i) => i + 1)];
  return (
    <div className="w-[280px] rounded-md border border-border bg-surface-raised p-3 shadow-[0_2px_0_0_var(--shadow-hard)]">
      <div className="mb-2 flex items-center justify-between">
        <Button variant="transparent" size="xs" iconOnly icon={ChevronLeft} aria-label="Previous month" onClick={() => setMonth((m) => m - 1)} />
        <span className="text-sm font-medium text-foreground">{month === 0 ? "December 2026" : month > 0 ? "January 2027" : "November 2026"}</span>
        <Button variant="transparent" size="xs" iconOnly icon={ChevronRight} aria-label="Next month" onClick={() => setMonth((m) => m + 1)} />
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-center">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1 text-[11px] font-medium text-muted-foreground">
            {d}
          </div>
        ))}
        {cells.map((d, i) => {
          if (d === null) return <div key={i} />;
          const past = d < today;
          const sunday = (i % 7) === 6;
          const selected = d === value;
          return (
            <button
              type="button"
              key={i}
              disabled={past || sunday}
              onClick={() => onChange(d)}
              className={cx(
                "relative h-9 cursor-pointer rounded-md text-sm transition-colors duration-100",
                "disabled:cursor-not-allowed disabled:text-subtle",
                selected
                  ? "bg-primary font-medium text-primary-foreground shadow-[0_2px_0_0_var(--primary-lip)]"
                  : "text-foreground enabled:hover:bg-surface-hover",
                d === today && !selected && "font-semibold text-primary"
              )}
            >
              {d}
              {d === today && !selected && <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-primary" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- Overlays ---------------- */

/**
 * Panel that slides in from a side. Rendered into document.body; Escape, the X or a backdrop click close it.
 * Focus moves in on open, Tab stays inside, and focus goes back to the opener on close.
 * Named by `title`, or by `aria-label` when there is no title.
 */
export function SlideOver({
  open,
  onClose,
  side = "right",
  title,
  "aria-label": ariaLabel,
  children,
  width = "w-[380px]",
}: {
  open: boolean;
  onClose: () => void;
  side?: "left" | "right";
  title?: ReactNode;
  /** Accessible name when there is no title. */
  "aria-label"?: string;
  children: ReactNode;
  width?: string;
}) {
  const panelRef = useRef<HTMLElement>(null);
  const isClient = useIsClient();
  const titleId = useId();
  useDialog(open, panelRef, onClose);

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-black/30 dark:bg-black/55"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            aria-label={title ? undefined : ariaLabel}
            tabIndex={-1}
            initial={{ x: side === "right" ? "100%" : "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: side === "right" ? "100%" : "-100%" }}
            transition={{ type: "spring", stiffness: 420, damping: 40 }}
            className={cx(
              "absolute top-0 bottom-0 flex max-w-[90vw] flex-col border-border bg-surface-raised text-foreground outline-none shadow-[0_0_0_1px_var(--shadow-hard)]",
              side === "right" ? "right-0 border-l" : "left-0 border-r",
              width
            )}
          >
            <div className={cx("flex h-14 shrink-0 items-center border-b border-border px-4", title ? "justify-between" : "justify-end")}>
              {title && (
                <div id={titleId} className="text-sm font-semibold text-foreground">
                  {title}
                </div>
              )}
              <Button variant="transparent" size="sm" iconOnly icon={X} aria-label="Close" onClick={onClose} />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
