"use client";

import { LogOut, MessageSquare, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logOut } from "@/auth/actions/actions";
import { userType } from "../registerForms/components/LockedRegisterForm";
import { SlideOver } from "./ui/extra";
import { Logo } from "./ui/Logo";
import { Avatar, ButtonLink, cx } from "./ui/ui";
import UnreadBadge from "./UnreadBadge";
import ThemeSwitcher from "./shell/ThemeSwitcher";
import { isActive, moreLinks, profileLink, topLinks } from "./shell/nav";

interface MobileDrawerProps {
  user: userType | null;
  unreadCount?: number;
  onOpenMessages?: () => void;
  onOpenSearch?: () => void;
  isOpen: boolean;
  onClose: () => void;
}

const rowClass =
  "flex h-10 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-sm font-medium text-left transition-colors";

/** Mobile Drawer (N3): slides in from the left, same links and actions as the top bar and account menu. */
export default function MobileDrawer({
  user,
  unreadCount = 0,
  onOpenMessages,
  onOpenSearch,
  isOpen,
  onClose,
}: MobileDrawerProps) {
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);
  const pages = user ? [...topLinks(user.role), ...moreLinks(user.role), profileLink] : [];

  return (
    <SlideOver
      open={isOpen}
      onClose={onClose}
      side="left"
      width="w-[300px]"
      aria-label="Mobile menu"
      title={<Logo className="h-[18px] w-auto text-foreground" />}
    >
      <div className="flex min-h-full flex-col gap-3 p-2">
        {user ? (
          <>
            <div className="flex items-center gap-3 px-3 py-2">
              <Avatar name={user.name} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              </div>
            </div>

            <nav aria-label="Pages" className="space-y-1">
              {onOpenSearch && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSearch();
                  }}
                  className={cx(rowClass, "text-foreground hover:bg-surface-hover")}
                >
                  <Search className="h-4 w-4" />
                  Search
                </button>
              )}
              {pages.map(({ name, href, icon: Icon }) => {
                const active = isActive(pathname, href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={cx(
                      rowClass,
                      active ? "bg-primary-muted text-primary" : "text-foreground hover:bg-surface-hover"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {name}
                  </Link>
                );
              })}
              {onOpenMessages && (
                <button
                  type="button"
                  onClick={onOpenMessages}
                  className={cx(rowClass, "text-foreground hover:bg-surface-hover")}
                >
                  <MessageSquare className="h-4 w-4" />
                  Messages
                  <UnreadBadge count={unreadCount} className="ml-auto" />
                </button>
              )}
            </nav>
          </>
        ) : (
          <div className="px-3 pt-2">
            <ButtonLink href="/authPage" variant="primary" onClick={onClose} className="w-full">
              Login / Register
            </ButtonLink>
          </div>
        )}

        <div className="mt-auto space-y-3 border-t border-border-muted px-3 pt-4">
          <ThemeSwitcher id="drawer-theme" />
          {user && (
            <button
              type="button"
              disabled={loggingOut}
              onClick={async () => {
                setLoggingOut(true);
                await logOut();
                setLoggingOut(false);
              }}
              className="flex h-10 w-full cursor-pointer items-center gap-3 rounded-md text-left text-sm font-medium text-danger disabled:opacity-40"
            >
              <LogOut className="h-4 w-4" />
              {loggingOut ? "Logging Out..." : "Log Out"}
            </button>
          )}
        </div>
      </div>
    </SlideOver>
  );
}
