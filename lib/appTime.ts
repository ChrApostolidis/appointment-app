// Working hours, closed dates and slot times are wall clock times in one place: Greece.
// The server runs in UTC on Vercel, so every date it builds or formats goes through here
// instead of the server's own clock.

export const APP_TIME_ZONE = "Europe/Athens";

/** A calendar day as "YYYY-MM-DD". */
export type DateKey = string;

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

const partsFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: APP_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function zonedParts(at: number) {
  const parts = Object.fromEntries(
    partsFormat.formatToParts(at).map((p) => [p.type, p.value])
  );
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
}

/** How far the app time zone is ahead of UTC at this instant, in ms. */
function zoneOffset(at: number) {
  const p = zonedParts(at);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(at / 1000) * 1000;
}

export function isDateKey(value: string): value is DateKey {
  return DATE_KEY.test(value);
}

/** The calendar day this instant falls on in Greece. */
export function dateKeyOf(date: Date): DateKey {
  const p = zonedParts(date.getTime());
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

export function todayKey(): DateKey {
  return dateKeyOf(new Date());
}

export function addDaysToKey(key: DateKey, days: number): DateKey {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** "monday", "tuesday" and so on, the keys used in working hours. */
export function weekdayOfKey(key: DateKey) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d))
    .toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" })
    .toLowerCase();
}

/** The instant a wall clock time ("09:30") happens on that day in Greece. */
export function zonedDateTime(key: DateKey, time: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const wall = Date.UTC(y, m - 1, d, hour, minute);
  let at = wall - zoneOffset(wall);
  // Near a daylight saving switch the offset at the result can differ from the first guess.
  const corrected = wall - zoneOffset(at);
  if (corrected !== at) at = corrected;
  return new Date(at);
}

/** "14:00", in Greek time. */
export function formatAppTime(date: Date | string) {
  return new Date(date).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: APP_TIME_ZONE,
  });
}

/** "Thu, 24 Dec, 14:00", in Greek time. */
export function formatAppDayTime(date: Date | string) {
  const day = new Date(date).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: APP_TIME_ZONE,
  });
  return `${day.replace(/^(\w+) /, "$1, ")}, ${formatAppTime(date)}`;
}

/** "22/12/2026", in Greek time. */
export function formatAppDate(date: Date | string) {
  return new Date(date).toLocaleDateString("en-GB", { timeZone: APP_TIME_ZONE });
}
