import { formatAppTime } from "@/lib/appTime";

export function addMinutes(date: Date, minutes: number) {
  return new Date(date.getTime() + minutes * 60_000);
}

export function overlaps(
  slotStart: Date,
  slotEnd: Date,
  booking: { startAt: Date; endAt: Date }
) {
  return slotStart < booking.endAt && slotEnd > booking.startAt;
}

/** "14:00" in Greek time, so the server (UTC on Vercel) and the page agree. */
export const formatTime = (iso: Date) => formatAppTime(iso);

const WEEKDAY_MAP: Record<string, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

export function weekdayIndex(day: string) {
  return WEEKDAY_MAP[day.toLowerCase()];
}
