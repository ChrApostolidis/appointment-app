"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { MessageSquare, Moon, Search, Sun } from "lucide-react";
import { userType } from "../registerForms/components/LockedRegisterForm";
import Profile from "./Profile";
import NavMenu from "./NavMenu";
import MobileDrawer from "./MobileDrawer";
import CommandPalette, { type PaletteItem } from "./CommandPalette";
import { moreLinks, profileLink, settingsLink, topLinks } from "./shell/nav";
import { BurgerButton } from "./ui/extra";
import { Logo } from "./ui/Logo";
import { useIsClient } from "./ui/dialog";
import { Button, ButtonLink, Kbd } from "./ui/ui";
import { homePath } from "@/auth/homePath";
import { getUnreadCounts } from "@/app/messages/actions/actions";
import NotificationBell from "@/app/notifications/components/NotificationBell";
import MessagesPanel, {
  type MessagesPanelRequest,
} from "@/app/messages/components/MessagesPanel";
import {
  OPEN_MESSAGES_EVENT,
  UNREAD_MESSAGES_CHANGED_EVENT,
  type OpenMessagesDetail,
} from "@/app/messages/events";

const UNREAD_POLL_INTERVAL_MS = 30_000;

/** Top Bar (N1): wordmark, role links, search box (opens the palette), theme switcher, account menu. */
export default function Header({ user }: { user: userType | null }) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useIsClient();
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationCount, setNotificationCount] = useState(0);
  const notificationsReadAt = useRef(0);
  const [messagesRequest, setMessagesRequest] =
    useState<MessagesPanelRequest | null>(null);

  const canMessage = user?.role === "user" || user?.role === "provider";

  const openMessages = useCallback((conversationId?: string) => {
    setMenuOpen(false);
    setMessagesRequest((prev) => ({
      key: (prev?.key ?? 0) + 1,
      conversationId: conversationId ?? null,
    }));
  }, []);

  const closeMessages = useCallback(() => setMessagesRequest(null), []);

  // Lets other components (e.g. "Message Provider") open the panel
  useEffect(() => {
    if (!canMessage) return;
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<OpenMessagesDetail>).detail;
      openMessages(detail?.conversationId);
    };
    window.addEventListener(OPEN_MESSAGES_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_MESSAGES_EVENT, onOpen);
  }, [canMessage, openMessages]);

  useEffect(() => {
    if (!canMessage) return;

    let cancelled = false;
    const refresh = async () => {
      const startedAt = Date.now();
      try {
        const { messages, notifications } = await getUnreadCounts();
        if (cancelled) return;
        setUnreadCount(messages);
        // An answer from before the list was read would bring the old count back.
        if (startedAt >= notificationsReadAt.current) setNotificationCount(notifications);
      } catch {
        // Ignore transient failures; the next poll will retry.
      }
    };

    refresh();

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, UNREAD_POLL_INTERVAL_MS);

    const onVisibility = () => {
      if (document.visibilityState === "visible") refresh();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener(UNREAD_MESSAGES_CHANGED_EVENT, refresh);

    return () => {
      cancelled = true;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener(UNREAD_MESSAGES_CHANGED_EVENT, refresh);
    };
  }, [canMessage]);

  const onNotificationsRead = useCallback(() => {
    notificationsReadAt.current = Date.now();
    setNotificationCount(0);
  }, []);

  const visibleUnreadCount = canMessage ? unreadCount : 0;

  // Ctrl+K / Cmd+K opens the palette from anywhere, except while typing in some other field.
  const hasPalette = !!user;
  useEffect(() => {
    if (!hasPalette) return;
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "k") return;
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if (typing && !t.closest("[data-command-palette]")) return;
      e.preventDefault();
      setPaletteOpen((o) => !o);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [hasPalette]);

  const isDark = mounted && resolvedTheme === "dark";
  // Detected after mount so the server render (Ctrl) matches hydration
  const isMac = mounted && /Mac|iPhone|iPad/.test(navigator.platform);

  const paletteItems = useMemo<PaletteItem[]>(() => {
    if (!user) return [];
    const pages = [...topLinks(user.role), ...moreLinks(user.role), profileLink, settingsLink];
    const items: PaletteItem[] = pages.map((l) => ({
      id: l.href,
      group: "Go to",
      label: l.name,
      icon: l.icon,
      run: () => router.push(l.href),
    }));
    if (canMessage) {
      items.push({
        id: "messages",
        group: "Go to",
        label: visibleUnreadCount > 0 ? `Messages (${visibleUnreadCount} unread)` : "Messages",
        icon: MessageSquare,
        run: () => openMessages(),
      });
    }
    items.push({
      id: "theme",
      group: "Actions",
      label: "Toggle theme",
      icon: isDark ? Sun : Moon,
      run: () => setTheme(isDark ? "light" : "dark"),
    });
    return items;
  }, [user, canMessage, visibleUnreadCount, isDark, router, openMessages, setTheme]);

  const closePalette = useCallback(() => setPaletteOpen(false), []);

  return (
    <>
      {/* Spacer to prevent layout shift when header is fixed */}
      <div className="h-14"></div>
      <header className="fixed top-0 left-0 z-50 w-full border-b border-border bg-surface">
        <div className="flex h-14 items-center gap-4 px-4 lg:gap-6 lg:px-6">
          <Link href={user ? homePath(user) : "/"} aria-label="AppointMe home" className="flex shrink-0 items-center">
            <Logo className="h-[22px] w-auto text-foreground" />
          </Link>

          <NavMenu user={user} />

          <div className="ml-auto flex items-center gap-2">
            {user && (
              <>
                <button
                  type="button"
                  onClick={() => setPaletteOpen(true)}
                  className="hidden h-8 w-56 cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface-sunken px-2.5 text-sm text-subtle transition-colors hover:border-primary/50 xl:flex"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  Search...
                  <span className="sr-only">Opens the command palette</span>
                  <span className="ml-auto flex gap-1" aria-hidden="true">
                    <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
                    <Kbd>K</Kbd>
                  </span>
                </button>
                <span className="xl:hidden">
                  <Button
                    variant="transparent"
                    size="sm"
                    iconOnly
                    icon={Search}
                    aria-label="Search pages and actions"
                    onClick={() => setPaletteOpen(true)}
                  />
                </span>
              </>
            )}

            {canMessage && <NotificationBell count={notificationCount} onRead={onNotificationsRead} />}

            {user ? (
              <div className="hidden lg:block">
                <Profile
                  user={user}
                  unreadCount={visibleUnreadCount}
                  onOpenMessages={canMessage ? () => openMessages() : undefined}
                />
              </div>
            ) : (
              <ButtonLink href="/authPage" variant="primary" size="sm" className="hidden sm:inline-flex">
                Login / Register
              </ButtonLink>
            )}

            <div className="relative lg:hidden">
              <BurgerButton open={menuOpen} onClick={() => setMenuOpen((s) => !s)} />
              {visibleUnreadCount > 0 && !menuOpen && (
                <>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-1 -right-1 h-3 w-3 rounded-full bg-primary ring-2 ring-surface"
                  />
                  <span className="sr-only">Unread messages</span>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
      <MobileDrawer
        user={user}
        unreadCount={visibleUnreadCount}
        onOpenMessages={canMessage ? () => openMessages() : undefined}
        onOpenSearch={user ? () => setPaletteOpen(true) : undefined}
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
      {user && <CommandPalette open={paletteOpen} onClose={closePalette} items={paletteItems} />}
      {user && canMessage && (
        <MessagesPanel
          user={user}
          request={messagesRequest}
          onClose={closeMessages}
        />
      )}
    </>
  );
}
