import { formatAppDayTime } from "@/lib/appTime";
import type { NotificationItem } from "./schema";

export type NotificationText = {
  /** The actor's name goes between these two. */
  before: string;
  after: string;
  /** Null when there is nothing left to open. */
  href: string | null;
};

/** The sentence and link of a notification, for example "Mary Parker" + " booked Haircut for Mon, 4 Jan, 10:00." */
export function describeNotification(n: NotificationItem): NotificationText {
  const when = n.startAt ? formatAppDayTime(n.startAt) : "";
  // The booking may have moved on since, so the link follows its status now.
  const bookingHref = n.bookingStatus ? `/myAppointments?tab=${n.bookingStatus}` : null;
  const needsConfirming = n.bookingStatus === "Pending";

  switch (n.type) {
    case "booking_new":
      return {
        before: "",
        after: ` booked ${n.serviceName ?? "an appointment"} for ${when}.${needsConfirming ? " Confirm it before it starts." : ""}`,
        href: bookingHref,
      };
    case "booking_rescheduled":
      return {
        before: "",
        after: ` moved ${n.serviceName ?? "their appointment"} to ${when}.${needsConfirming ? " It needs confirming again." : ""}`,
        href: bookingHref,
      };
    case "booking_confirmed":
      return { before: "", after: ` confirmed your booking for ${when}.`, href: bookingHref };
    case "booking_cancelled":
      return { before: "", after: ` cancelled the booking for ${when}.`, href: bookingHref };
    case "booking_expired":
      return {
        before: "Your booking with ",
        after: ` for ${when} was cancelled because it wasn't confirmed in time.`,
        href: bookingHref,
      };
    case "account_deleted":
      return {
        before: "",
        after: ` closed their account, so the booking for ${when} was cancelled.`,
        href: null,
      };
    case "review_new":
      return {
        before: "",
        after: n.stars ? ` left you a ${n.stars} star review.` : " left you a review.",
        href: "/dashboard",
      };
    case "review_reply":
      return {
        before: "",
        after: " replied to your review.",
        href: n.actorId ? `/book/${n.actorId}` : null,
      };
  }
}

/** "Just now", "5 min ago", "3 hours ago", "2 days ago", then the date. */
export function timeAgo(date: Date) {
  const minutes = Math.floor((Date.now() - date.getTime()) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return days === 1 ? "1 day ago" : `${days} days ago`;
  return formatAppDayTime(date);
}
