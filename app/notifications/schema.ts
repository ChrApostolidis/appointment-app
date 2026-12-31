import type { NotificationType } from "@/drizzle/schema";

/** How many the bell's list shows. */
export const NOTIFICATIONS_LIMIT = 20;
/** Older ones are deleted by the cron. */
export const NOTIFICATIONS_KEEP_DAYS = 90;

export type NotificationItem = {
  id: string;
  type: NotificationType;
  /** Who did it, or the other side of a booking that wasn't confirmed in time. */
  actorName: string | null;
  /** Null once their account is deleted. */
  actorId: string | null;
  /** The provider's logo. Null for customers, who have no picture. */
  actorLogoUrl: string | null;
  /** The booking's status now. Null for reviews, or once the booking is deleted. */
  bookingStatus: string | null;
  serviceName: string | null;
  startAt: Date | null;
  stars: number | null;
  createdAt: Date;
  /** Unread until the list was opened this time. */
  isNew: boolean;
};

export type UnreadCounts = { messages: number; notifications: number };
