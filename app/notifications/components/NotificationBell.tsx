"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  CalendarCheck,
  CalendarClock,
  CalendarPlus,
  CalendarX,
  type LucideIcon,
  MessageSquareReply,
  Star,
} from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { Alert, CountBadge, Skeleton } from "@/app/components/ui/extra";
import { useDismiss } from "@/app/components/ui/Menu";
import { Button, cx } from "@/app/components/ui/ui";
import type { NotificationType } from "@/drizzle/schema";
import { openNotifications } from "../actions/actions";
import { describeNotification, timeAgo } from "../describe";
import type { NotificationItem } from "../schema";

const icons: Record<NotificationType, { icon: LucideIcon; tone: string }> = {
  booking_new: { icon: CalendarPlus, tone: "text-warning" },
  booking_rescheduled: { icon: CalendarClock, tone: "text-warning" },
  booking_confirmed: { icon: CalendarCheck, tone: "text-success" },
  booking_cancelled: { icon: CalendarX, tone: "text-danger" },
  booking_expired: { icon: CalendarX, tone: "text-danger" },
  account_deleted: { icon: CalendarX, tone: "text-danger" },
  review_new: { icon: Star, tone: "text-primary" },
  review_reply: { icon: MessageSquareReply, tone: "text-primary" },
};

function Row({ item, onOpen }: { item: NotificationItem; onOpen: () => void }) {
  const { icon: Icon, tone } = icons[item.type];
  const { before, after, href } = describeNotification(item);
  const row = "flex items-start gap-3 rounded-[5px] px-2 py-2.5 text-left";

  const content = (
    <>
      <Icon className={cx("mt-0.5 h-4 w-4 shrink-0", tone)} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm break-words text-foreground">
          {before}
          <span className="font-semibold">{item.actorName ?? "Someone"}</span>
          {after}
        </span>
        <span className="mt-0.5 block text-xs text-muted-foreground">{timeAgo(item.createdAt)}</span>
      </span>
      {item.isNew && (
        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary">
          <span className="sr-only">New</span>
        </span>
      )}
    </>
  );

  return (
    <li>
      {href ? (
        <Link
          href={href}
          prefetch={false}
          onClick={onOpen}
          className={cx(row, "outline-none hover:bg-surface-hover focus-visible:bg-surface-hover")}
        >
          {content}
        </Link>
      ) : (
        <div className={row}>{content}</div>
      )}
    </li>
  );
}

/** The bell in the header: unread count, and a list that marks everything as read when it opens. */
export default function NotificationBell({
  count,
  onRead,
}: {
  count: number;
  /** Called once the server has marked them as read. */
  onRead: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  // Only the newest load may fill the list.
  const loadId = useRef(0);
  const wrapRef = useDismiss(open, () => setOpen(false));

  const load = async () => {
    const id = ++loadId.current;
    setItems(null);
    setFailed(false);
    try {
      const loaded = await openNotifications();
      onRead();
      if (id === loadId.current) setItems(loaded);
    } catch {
      if (id === loadId.current) setFailed(true);
    }
  };

  const toggle = () => {
    if (!open) void load();
    setOpen(!open);
  };

  return (
    <div
      ref={wrapRef}
      className="relative"
      onBlur={(e) => {
        // Tabbing past the list closes it. A click on plain text has no next target.
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <Button
        variant="transparent"
        size="sm"
        iconOnly
        icon={Bell}
        aria-expanded={open}
        aria-label={count > 0 ? `Notifications, ${count} unread` : "Notifications"}
        onClick={toggle}
      />
      {count > 0 && (
        <span aria-hidden="true" className="pointer-events-none absolute -top-1.5 -right-1.5 inline-flex">
          <CountBadge count={count} />
        </span>
      )}

      <AnimatePresence>
        {open && (
          <motion.section
            aria-label="Notifications"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -2, scale: 0.98, transition: { duration: 0.08 } }}
            transition={{ duration: 0.12, ease: [0.2, 0.9, 0.3, 1] }}
            style={{ transformOrigin: "top right" }}
            className={cx(
              "fixed inset-x-4 top-[3.75rem] z-40 rounded-md border border-border bg-surface-raised shadow-[0_2px_0_0_var(--shadow-hard)]",
              "sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-1.5 sm:w-96"
            )}
          >
            <h2 className="border-b border-border-muted px-3 py-2.5 text-sm font-semibold text-foreground">
              Notifications
            </h2>
            <div className="max-h-[min(26rem,calc(100dvh-8rem))] overflow-y-auto p-1" aria-busy={!items && !failed}>
              {failed ? (
                <div role="alert" className="space-y-2 p-2">
                  <Alert variant="danger">Could not load your notifications.</Alert>
                  <Button size="sm" onClick={() => void load()}>
                    Try again
                  </Button>
                </div>
              ) : !items ? (
                <div role="status">
                  <span className="sr-only">Loading notifications...</span>
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex items-start gap-3 px-2 py-2.5">
                      <Skeleton className="mt-0.5 h-4 w-4 shrink-0" />
                      <div className="flex-1">
                        <Skeleton className="my-1 h-3 w-full" />
                        <Skeleton className="mt-2 h-2.5 w-20" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : items.length === 0 ? (
                <p className="px-2 py-8 text-center text-sm text-muted-foreground">Nothing new yet.</p>
              ) : (
                <ul>
                  {items.map((item) => (
                    <Row key={item.id} item={item} onOpen={() => setOpen(false)} />
                  ))}
                </ul>
              )}
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
