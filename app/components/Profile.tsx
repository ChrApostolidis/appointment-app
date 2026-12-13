"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LogOut, type LucideIcon, MessageSquare, Moon, Sun } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { logOut } from "@/auth/actions/actions";
import { userType } from "../registerForms/components/LockedRegisterForm";
import { useIsClient } from "./ui/dialog";
import { Avatar, cx } from "./ui/ui";
import UnreadBadge from "./UnreadBadge";
import { moreLinks, profileLink } from "./shell/nav";

type Item = { label: string; icon: LucideIcon; onSelect: () => void; danger?: boolean; disabled?: boolean; badge?: number };

/**
 * Account Menu (N2): avatar with the unread badge. Same look as the kit's ActionMenu, plus a name/email header
 * (ActionMenu has no slot for one). Enter/Space opens, arrows move, Escape closes and returns focus.
 */
export default function Profile({
  user,
  unreadCount = 0,
  onOpenMessages,
}: {
  user: userType;
  unreadCount?: number;
  onOpenMessages?: () => void;
}) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useIsClient();
  const isDark = mounted && resolvedTheme === "dark";
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  const items: Item[][] = [
    [
      { label: profileLink.name, icon: profileLink.icon, onSelect: () => router.push(profileLink.href) },
      ...moreLinks(user.role).map((l) => ({
        label: l.name,
        icon: l.icon,
        onSelect: () => router.push(l.href),
      })),
      ...(onOpenMessages
        ? [{ label: "Messages", icon: MessageSquare, onSelect: onOpenMessages, badge: unreadCount }]
        : []),
    ],
    [
      {
        label: "Toggle theme",
        icon: isDark ? Sun : Moon,
        onSelect: () => setTheme(isDark ? "light" : "dark"),
      },
    ],
    [
      {
        label: loggingOut ? "Logging Out..." : "Log Out",
        icon: LogOut,
        danger: true,
        disabled: loggingOut,
        onSelect: async () => {
          setLoggingOut(true);
          await logOut();
          setLoggingOut(false);
        },
      },
    ],
  ];

  useEffect(() => {
    if (!open) return;
    const menuItems = () =>
      Array.from(wrapRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])') ?? []);
    const frame = requestAnimationFrame(() => menuItems()[0]?.focus());
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (e.key === "Tab") {
        triggerRef.current?.focus();
        setOpen(false);
        return;
      }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const list = menuItems();
      if (list.length === 0) return;
      const at = list.indexOf(document.activeElement as HTMLElement);
      const next = e.key === "ArrowDown" ? (at + 1) % list.length : (at - 1 + list.length) % list.length;
      list[next].focus();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey, true);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={
          unreadCount > 0
            ? `Account menu, ${unreadCount} unread ${unreadCount === 1 ? "message" : "messages"}`
            : "Account menu"
        }
        className="relative flex cursor-pointer rounded-md"
      >
        <Avatar name={user.name} size="sm" />
        <UnreadBadge count={unreadCount} className="absolute -top-2 -right-2" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="Account"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -2, scale: 0.98, transition: { duration: 0.08 } }}
            transition={{ duration: 0.12, ease: [0.2, 0.9, 0.3, 1] }}
            style={{ transformOrigin: "top right" }}
            className="absolute top-full right-0 z-40 mt-1.5 w-64 rounded-md border border-border bg-surface-raised p-1 shadow-[0_2px_0_0_var(--shadow-hard)]"
          >
            <div className="px-2 py-2">
              <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
            {items.map((group, gi) => (
              <div key={gi}>
                <div className="my-1 h-px bg-border-muted" />
                {group.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onClick={() => {
                      // Log Out keeps the menu mounted so its pending label shows; the rest close first.
                      if (!item.danger) close();
                      void item.onSelect();
                    }}
                    className={cx(
                      "flex h-8 w-full cursor-pointer items-center gap-2 rounded-[5px] px-2 text-left text-sm outline-none",
                      "disabled:cursor-not-allowed disabled:opacity-40",
                      item.danger
                        ? "text-danger hover:bg-danger/10 focus:bg-danger/10"
                        : "text-foreground hover:bg-surface-hover focus:bg-surface-hover"
                    )}
                  >
                    <item.icon className="h-4 w-4 opacity-80" />
                    {item.label}
                    {item.badge ? <UnreadBadge count={item.badge} className="ml-auto" /> : null}
                  </button>
                ))}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
