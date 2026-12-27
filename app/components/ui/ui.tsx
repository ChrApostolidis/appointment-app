"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  CircleDot,
  CircleHelp,
  Clock,
  LucideIcon,
  Search,
  X,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import {
  ButtonHTMLAttributes,
  ComponentProps,
  forwardRef,
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
  useId,
  useRef,
  useState,
} from "react";
import Image from "next/image";

export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

/* ------------------------------------------------------------------ */
/* Button: raised "key" with a darker lip; lifts on hover, presses flat */
/* ------------------------------------------------------------------ */

type Variant = "primary" | "default" | "danger" | "transparent";
type Size = "md" | "sm" | "xs";
type Joined = "first" | "middle" | "last";

const lipClass: Record<Variant, string> = {
  primary: "bg-primary-lip",
  default: "bg-button-lip",
  danger: "bg-danger-lip",
  transparent: "",
};

const faceClass: Record<Variant, string> = {
  primary: "bg-primary text-primary-foreground border border-primary-lip/30",
  default: "bg-button-face text-foreground border border-border",
  danger: "bg-danger text-white border border-danger-lip/30",
  transparent:
    "bg-transparent text-muted-foreground hover:text-foreground hover:bg-surface-hover border border-transparent",
};

const sizeClass: Record<Size, string> = {
  md: "h-9 px-4 text-sm gap-1.5",
  sm: "h-8 px-3 text-sm gap-1.5",
  xs: "h-7 px-2 text-xs gap-1",
};

const iconSizeClass: Record<Size, string> = {
  md: "h-9 w-9",
  sm: "h-8 w-8",
  xs: "h-7 w-7",
};

const radiusClass: Record<Size, string> = {
  md: "rounded-lg",
  sm: "rounded-md",
  xs: "rounded-[5px]",
};

const joinedRadiusClass: Record<Size, Record<Joined, string>> = {
  md: { first: "rounded-l-lg rounded-r-none", middle: "rounded-none", last: "rounded-r-lg rounded-l-none" },
  sm: { first: "rounded-l-md rounded-r-none", middle: "rounded-none", last: "rounded-r-md rounded-l-none" },
  xs: {
    first: "rounded-l-[5px] rounded-r-none",
    middle: "rounded-none",
    last: "rounded-r-[5px] rounded-l-none",
  },
};

function joinedRadius(size: Size, joined?: Joined) {
  return joined ? joinedRadiusClass[size][joined] : radiusClass[size];
}

type ButtonLook = {
  variant?: Variant;
  size?: Size;
  icon?: LucideIcon;
  iconOnly?: boolean;
  joined?: Joined;
  trailing?: ReactNode;
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & ButtonLook;

/** The darker lip behind the face: the outer element of Button and ButtonLink. */
function lipClasses(variant: Variant, size: Size, joined: Joined | undefined, className?: string) {
  return cx(
    "group relative inline-flex shrink-0 cursor-pointer align-middle font-medium select-none",
    "disabled:cursor-not-allowed disabled:opacity-50",
    joined && joined !== "first" && "-ml-px",
    joinedRadius(size, joined),
    lipClass[variant],
    className
  );
}

function ButtonFace({
  variant,
  size,
  joined,
  icon: Icon,
  iconOnly,
  trailing,
  disabled,
  children,
}: Required<Pick<ButtonLook, "variant" | "size">> &
  Omit<ButtonLook, "variant" | "size"> & { disabled?: boolean; children?: ReactNode }) {
  const raised = variant !== "transparent";
  return (
    <span
      className={cx(
        "relative inline-flex items-center justify-center whitespace-nowrap",
        !iconOnly && "w-full",
        "transition-[transform,background-color,color] duration-[120ms] ease-[var(--ease-spring)]",
        raised && "-translate-y-[2px]",
        raised && !disabled && "group-hover:-translate-y-[3px] group-active:translate-y-0",
        joinedRadius(size, joined),
        faceClass[variant],
        iconOnly ? iconSizeClass[size] : sizeClass[size]
      )}
    >
      {Icon && <Icon className={size === "xs" ? "h-3.5 w-3.5" : "h-4 w-4"} />}
      {!iconOnly && children}
      {trailing}
    </span>
  );
}

/** Defaults to type="button" so it never submits a form by accident; pass type="submit" to submit. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "default",
    size = "md",
    icon,
    iconOnly,
    joined,
    trailing,
    className,
    children,
    disabled,
    type = "button",
    ...rest
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      className={lipClasses(variant, size, joined, className)}
      {...rest}
    >
      <ButtonFace
        variant={variant}
        size={size}
        joined={joined}
        icon={icon}
        iconOnly={iconOnly}
        trailing={trailing}
        disabled={disabled}
      >
        {children}
      </ButtonFace>
    </button>
  );
});

export type ButtonLinkProps = Omit<ComponentProps<typeof Link>, "children"> & ButtonLook & { children?: ReactNode };

/** Same look as Button, rendered as a Next.js Link for navigation. */
export function ButtonLink({
  variant = "default",
  size = "md",
  icon,
  iconOnly,
  joined,
  trailing,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  const look = lipClasses(variant, size, joined, className);
  const face = (
    <ButtonFace variant={variant} size={size} joined={joined} icon={icon} iconOnly={iconOnly} trailing={trailing}>
      {children}
    </ButtonFace>
  );
  // A section of the same page: next/link scrolls there once and ignores the next clicks, a plain link always does.
  if (typeof rest.href === "string" && rest.href.startsWith("#")) {
    return (
      <a href={rest.href} className={look}>
        {face}
      </a>
    );
  }
  return (
    <Link className={look} {...rest}>
      {face}
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Inputs: sunken surface, accent ring on focus                        */
/* ------------------------------------------------------------------ */

const inputBase =
  "w-full rounded-lg border border-border bg-surface-sunken text-sm text-foreground placeholder:text-subtle " +
  "shadow-[inset_0_1px_0_0_var(--shadow-hard)] outline-none transition-[border-color,box-shadow] duration-100 " +
  "focus:border-primary focus:shadow-[0_0_0_2px_color-mix(in_srgb,var(--primary)_30%,transparent)] " +
  "disabled:cursor-not-allowed disabled:text-muted-foreground";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...rest }, ref) {
    return <input ref={ref} className={cx(inputBase, "h-9 px-3", className)} {...rest} />;
  }
);

export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cx(inputBase, "min-h-24 resize-y px-3 py-2", className)} {...rest} />;
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={cx("relative", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-subtle" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="pr-8 pl-9"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-1 text-subtle hover:text-foreground"
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Panels: bordered surface with an uppercase header and divided rows  */
/* ------------------------------------------------------------------ */

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section className={cx("rounded-md border border-border bg-surface", className)}>
      {children}
    </section>
  );
}

export function PanelHeader({ title, action, info }: { title: string; action?: ReactNode; info?: ReactNode }) {
  return (
    <div className="flex h-11 items-center justify-between border-b border-border px-4">
      <h2 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {title}
        {info && <InfoTip label={`About ${title}`}>{info}</InfoTip>}
      </h2>
      {action}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* InfoTip: small "?" next to a label that explains the field          */
/* ------------------------------------------------------------------ */

export function InfoTip({ children, label = "More info" }: { children: ReactNode; label?: string }) {
  const [open, setOpen] = useState(false);
  const openAtPress = useRef(false);
  const id = useId();
  return (
    <span
      className="relative inline-flex align-middle"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <motion.button
        type="button"
        aria-label={label}
        aria-describedby={open ? id : undefined}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onPointerDown={() => {
          openAtPress.current = open;
        }}
        // A tap focuses the button first, which opens the tip, so the click must not close it again.
        // detail is 0 for keyboard clicks, which have no press.
        onClick={(e) => setOpen((o) => (e.detail === 0 ? !o : !openAtPress.current))}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        animate={open ? { rotate: 12, scale: 1.15 } : { rotate: 0, scale: 1 }}
        whileTap={{ scale: 0.9 }}
        transition={{ type: "spring", stiffness: 500, damping: 15 }}
        className={cx(
          "flex h-4 w-4 cursor-help items-center justify-center rounded-full transition-colors duration-150",
          open ? "text-primary" : "text-subtle"
        )}
      >
        <CircleHelp className="h-3.5 w-3.5" strokeWidth={2.25} />
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.span
            id={id}
            role="tooltip"
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98, transition: { duration: 0.1 } }}
            transition={{ duration: 0.18, ease: [0.2, 0.9, 0.3, 1.15] }}
            className="absolute bottom-full -left-2.5 z-40 mb-2 w-64 max-w-[80vw] origin-bottom-left rounded-md border border-border bg-surface-raised px-3 py-2 text-left text-xs leading-relaxed font-normal text-foreground normal-case shadow-[0_2px_0_0_var(--shadow-hard)]"
          >
            {children}
            <span className="absolute top-full left-[13px] -mt-[5px] h-2.5 w-2.5 rotate-45 border-r border-b border-border bg-surface-raised" />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

export function PanelRow({
  label,
  help,
  info,
  children,
}: {
  label: string;
  help?: ReactNode;
  info?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-border-muted px-4 py-3.5 last:border-b-0 md:flex-row md:items-center md:justify-between md:gap-8">
      <div className="min-w-0 md:w-1/2">
        <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
          {label}
          {info && <InfoTip label={`About ${label}`}>{info}</InfoTip>}
        </div>
        {help && <div className="mt-0.5 text-xs text-muted-foreground">{help}</div>}
      </div>
      <div className="flex md:w-1/2 md:justify-end">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Toggle: pill track, round thumb carries a check or cross            */
/* ------------------------------------------------------------------ */

/** Controlled: the caller owns `checked` and flips it in `onChange`. */
export function Toggle({
  checked,
  onChange,
  label,
  disabled,
  id,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
  id?: string;
}) {
  return (
    <button
      type="button"
      id={id}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150",
        "disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "border-primary-lip/40 bg-primary" : "border-border bg-surface-sunken"
      )}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 700, damping: 35 }}
        className={cx(
          "flex h-[18px] w-[18px] items-center justify-center rounded-full border shadow-[0_1px_0_0_var(--shadow-hard)]",
          checked
            ? "ml-[22px] border-primary-lip/30 bg-white text-primary-lip"
            : "ml-[2px] border-border bg-button-face text-muted-foreground"
        )}
      >
        {checked ? <Check className="h-3 w-3" strokeWidth={3} /> : <X className="h-3 w-3" strokeWidth={3} />}
      </motion.span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-b-2 border-border bg-surface px-1 font-sans text-[11px] font-medium text-muted-foreground">
      {children}
    </kbd>
  );
}

/** Up to two capital letters from a name. */
export const initialsOf = (name: string) =>
  name
    .split(" ")
    .filter((p) => /^[a-z]/i.test(p))
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export function Avatar({
  name,
  src,
  size = "md",
}: {
  name: string;
  /** An image to show instead of the initials. The initials come back if it fails to load. */
  src?: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const initials = initialsOf(name);
  const s = size === "sm" ? "h-7 w-7 text-[11px]" : size === "lg" ? "h-14 w-14 text-lg" : "h-10 w-10 text-sm";
  if (src && failedSrc !== src) {
    const px = size === "sm" ? 28 : size === "lg" ? 56 : 40;
    return (
      <Image
        src={src}
        alt=""
        width={px}
        height={px}
        className={cx("shrink-0 rounded-md object-cover", s)}
        onError={() => setFailedSrc(src)}
      />
    );
  }
  return (
    <div
      className={cx(
        "flex shrink-0 items-center justify-center rounded-md bg-primary-muted font-semibold text-primary",
        s
      )}
    >
      {initials}
    </div>
  );
}

export type Status = "Upcoming" | "Pending" | "Completed" | "Cancelled";

const statusMeta: Record<Status, { icon: LucideIcon; className: string }> = {
  Upcoming: { icon: CircleDot, className: "text-info" },
  Pending: { icon: Clock, className: "text-warning" },
  Completed: { icon: CheckCircle2, className: "text-success" },
  Cancelled: { icon: XCircle, className: "text-danger" },
};

/** Status as icon + text, never a filled pill: colour stays small. */
export function StatusLabel({ status }: { status: Status }) {
  const { icon: Icon, className } = statusMeta[status];
  return (
    <span className={cx("inline-flex items-center gap-1.5 text-sm font-medium", className)}>
      <Icon className="h-4 w-4" />
      {status}
    </span>
  );
}

export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="group/tt relative inline-flex">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute top-full left-1/2 z-50 mt-2 -translate-x-1/2 translate-y-1 rounded-md border border-border bg-surface-raised px-2.5 py-1.5 text-xs whitespace-nowrap text-foreground opacity-0 shadow-[0_2px_0_0_var(--shadow-hard)] transition-[opacity,transform] duration-150 group-hover/tt:translate-y-0 group-hover/tt:opacity-100 group-hover/tt:delay-300"
      >
        <span className="absolute -top-[5px] left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-t border-l border-border bg-surface-raised" />
        {label}
      </span>
    </span>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  text,
  action,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-surface-sunken text-subtle">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-medium text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function UnderlineTabs<T extends string>({
  tabs,
  value,
  onChange,
  id,
}: {
  tabs: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (v: T) => void;
  id: string;
}) {
  return (
    <div className="flex gap-1 border-b border-border" role="tablist">
      {tabs.map((t) => {
        const active = t.value === value;
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.value)}
            className={cx(
              "relative -mb-px flex h-10 cursor-pointer items-center gap-2 px-3 text-sm font-medium transition-colors",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
            {t.count !== undefined && (
              <span
                className={cx(
                  "rounded-[5px] px-1.5 text-xs leading-5",
                  active ? "bg-primary-muted text-primary" : "bg-surface-hover text-muted-foreground"
                )}
              >
                {t.count}
              </span>
            )}
            {active && (
              <motion.span
                layoutId={`tab-underline-${id}`}
                transition={{ type: "spring", stiffness: 600, damping: 40 }}
                className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-xl font-medium text-foreground">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
