import type { AppointmentSlot } from "../actions/actions";

/** One day's free times from the server. The API sends ISO strings, the page works with Dates. */
export async function fetchDaySlots(
  providerId: string,
  dateKey: string,
  signal: AbortSignal
): Promise<AppointmentSlot[] | "Closed"> {
  const res = await fetch(`/api/availability?providerId=${providerId}&date=${dateKey}`, { signal });
  if (!res.ok) throw new Error("Request failed");
  const { slots } = (await res.json()) as {
    slots: { startAt: string; endAt: string }[] | "Closed";
  };
  if (slots === "Closed") return "Closed";
  return slots.map((s) => ({ startAt: new Date(s.startAt), endAt: new Date(s.endAt) }));
}
