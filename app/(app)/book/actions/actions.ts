"use server";

import { db } from "@/drizzle/db";
import {
  appoinmentsTable,
  logoInfoTable,
  ProviderTable,
  servicesTable,
} from "@/drizzle/schema";
import { and, eq, gte, lt, ne } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { addMinutes, overlaps } from "../utils/helper";
import { sendBookingReceivedEmail } from "@/lib/mail";
import { notify } from "@/lib/notifications";
import {
  addDaysToKey,
  dateKeyOf,
  DateKey,
  todayKey,
  weekdayOfKey,
  zonedDateTime,
  formatAppDayTime,
} from "@/lib/appTime";
import {
  getProviderClosedDates,
  getProviderWorkingHoursById,
} from "@/app/(app)/profile/actions/profileActions";
import { getRatingSummaries } from "@/app/(app)/ratings/queries";
import type { RatingSummary } from "@/app/(app)/ratings/schema";
import { getCurrentUser } from "@/auth/currentUser";

export interface providers {
  id: string;
  userId: string;
  businessName: string;
  serviceCategory: string;
  description: string | null;
  location: string;
  logoId: string | null;
  logoUrl: string | null;
  // ISO string of the next free slot, null when there is none
  /** Formatted on the server, like the provider page, e.g. "Wed, 16 Dec, 09:00". */
  nextSlotLabel?: string | null;
  /** null when nobody has rated them, left out when ratings weren't read. */
  rating?: RatingSummary | null;
}

// The getProviders joins the tables 'providers' and 'logo_info' to fetch provider details along with their logo URLs.
export async function getProvidersByCategory(
  category: string
): Promise<{ userId: string; businessName: string }[]> {
  try {
    return await db
      .select({
        userId: ProviderTable.userId,
        businessName: ProviderTable.businessName,
      })
      .from(ProviderTable)
      .where(eq(ProviderTable.serviceCategory, category));
  } catch {
    return [];
  }
}

export async function getProviders(): Promise<providers[]> {
  try {
    const providers = await db
      .select({
        id: ProviderTable.id,
        userId: ProviderTable.userId,
        businessName: ProviderTable.businessName,
        serviceCategory: ProviderTable.serviceCategory,
        description: ProviderTable.description,
        location: ProviderTable.location,
        logoId: ProviderTable.logoId,
        logoUrl: logoInfoTable.logoUrl,
      })
      .from(ProviderTable)
      .leftJoin(logoInfoTable, eq(ProviderTable.logoId, logoInfoTable.logoId));

    return providers;
  } catch (error) {
    console.error("Error fetching providers:", error);
    return [];
  }
}

export type singleProvider = {
  businessName: string;
  serviceCategory: string;
  description: string | null;
  location: string;
  logoUrl: string | null;
  coverUrl: string | null;
};

export async function getProviderById(
  providerId: string
): Promise<singleProvider | null> {
  try {
    const cover = alias(logoInfoTable, "cover");
    const provider = await db
      .select({
        businessName: ProviderTable.businessName,
        serviceCategory: ProviderTable.serviceCategory,
        description: ProviderTable.description,
        location: ProviderTable.location,
        logoUrl: logoInfoTable.logoUrl,
        coverUrl: cover.logoUrl,
      })

      .from(ProviderTable)

      .leftJoin(logoInfoTable, eq(ProviderTable.logoId, logoInfoTable.logoId))
      .leftJoin(cover, eq(ProviderTable.coverId, cover.logoId))
      .where(eq(ProviderTable.userId, providerId))
      .limit(1);
    return provider[0];
  } catch (error) {
    console.error("Error fetching provider by ID:", error);
    return null;
  }
}

export type trueFalse = "true" | "false";

export type ProviderFilters = {
  serviceCategory?: string | string[];
  gender?: string;
  availability?: trueFalse;
};

export async function getFilteredProviders(
  options: ProviderFilters,
  page: string | string[],
  per_page: string | string[]
): Promise<{
  filteredProviders: providers[];
  totalCount: number;
}> {
  let filteredProviders = await getProviders();
  let startIndex = 0;
  let endIndex = 0;

  if (options?.serviceCategory) {
    const wanted = Array.isArray(options.serviceCategory)
      ? options.serviceCategory
      : [options.serviceCategory];
    const wantedSet = new Set(wanted);
    filteredProviders = filteredProviders.filter((provider) =>
      wantedSet.has(provider.serviceCategory)
    );
  }

  // Pagination
  // passing totalCount before slicing for pagination
  const totalCount = filteredProviders.length;
  if (page && per_page) {
    // Params might be an array checking first if the value is an array otherwise use the value directly
    const pageNum = Math.max(1, Number(Array.isArray(page) ? page[0] : page));
    const perPageNum = Math.max(
      1,
      Number(Array.isArray(per_page) ? per_page[0] : per_page)
    );
    startIndex = (pageNum - 1) * perPageNum;
    endIndex = Math.min(startIndex + perPageNum, totalCount);
    filteredProviders = filteredProviders.slice(startIndex, endIndex);
  }

  // A failed read leaves the ratings out: booking works without them.
  const ratingsRead = getRatingSummaries(filteredProviders.map((p) => p.userId)).catch((error) => {
    console.error("Error fetching ratings:", error);
    return null;
  });

  filteredProviders = await Promise.all(
    filteredProviders.map(async (provider) => {
      try {
        const slot = await getNextAvailableSlot(provider.userId);
        return { ...provider, nextSlotLabel: slot ? formatAppDayTime(slot.startAt) : null };
      } catch (error) {
        console.error("Error fetching next slot:", error);
        return { ...provider, nextSlotLabel: null };
      }
    })
  );

  const ratings = await ratingsRead;
  if (ratings) {
    filteredProviders = filteredProviders.map((provider) => ({
      ...provider,
      rating: ratings[provider.userId] ?? null,
    }));
  }

  return { filteredProviders, totalCount };
}

type WeeklyHours = NonNullable<Awaited<ReturnType<typeof getProviderWorkingHoursById>>>;
type BookedTime = { startAt: Date; endAt: Date };

export type AppointmentSlot = {
  startAt: Date;
  endAt: Date;
};

const SLOT_MINUTES = 60;

/**
 * Free one hour slots on one day, or "Closed" when the provider doesn't work that day.
 * The day and the working hours are Greek wall clock time, whatever clock the server runs on.
 */
function slotsForDay(
  key: DateKey,
  workingHours: WeeklyHours,
  closedDates: string[],
  bookings: BookedTime[],
  now: Date
): AppointmentSlot[] | "Closed" {
  const entry = workingHours[weekdayOfKey(key)];
  if (!entry || !entry.enabled || closedDates.includes(key)) return "Closed";

  const start = zonedDateTime(key, entry.start);
  const end = zonedDateTime(key, entry.end);
  const slots: AppointmentSlot[] = [];

  for (
    let slotStart = start;
    addMinutes(slotStart, SLOT_MINUTES) <= end;
    slotStart = addMinutes(slotStart, SLOT_MINUTES)
  ) {
    const slotEnd = addMinutes(slotStart, SLOT_MINUTES);
    if (slotStart <= now) continue; // already started
    if (!bookings.some((b) => overlaps(slotStart, slotEnd, b))) {
      slots.push({ startAt: slotStart, endAt: slotEnd });
    }
  }
  return slots;
}

/** Bookings that still hold their time. A cancelled booking frees its slot. */
function bookedTimes(providerId: string, from: Date, to: Date) {
  return db
    .select({ startAt: appoinmentsTable.startAt, endAt: appoinmentsTable.endAt })
    .from(appoinmentsTable)
    .where(
      and(
        eq(appoinmentsTable.providerId, providerId),
        ne(appoinmentsTable.status, "Cancelled"),
        gte(appoinmentsTable.startAt, from),
        lt(appoinmentsTable.startAt, to)
      )
    );
}

const SEARCH_DAYS = 30;

/** All free slots of the first day that has any (empty when none does), and the closed dates. */
export async function getNextAvailableDay(
  providerId: string
): Promise<{ slots: AppointmentSlot[]; closedDates: string[] }> {
  const workingHours = await getProviderWorkingHoursById(providerId);
  if (!workingHours) return { slots: [], closedDates: [] };

  const now = new Date();
  const today = todayKey();
  const [bookings, closedDates] = await Promise.all([
    bookedTimes(providerId, now, zonedDateTime(addDaysToKey(today, SEARCH_DAYS), "00:00")),
    getProviderClosedDates(providerId),
  ]);

  for (let i = 0; i < SEARCH_DAYS; i++) {
    const slots = slotsForDay(addDaysToKey(today, i), workingHours, closedDates, bookings, now);
    if (slots !== "Closed" && slots.length > 0) return { slots, closedDates };
  }
  return { slots: [], closedDates };
}

export async function getNextAvailableSlot(
  providerId: string
): Promise<AppointmentSlot | undefined> {
  return (await getNextAvailableDay(providerId)).slots[0];
}

/** Free slots on one calendar day, given as "YYYY-MM-DD". */
export async function getAvailableAppointments(
  dateKey: DateKey,
  providerId: string
): Promise<AppointmentSlot[] | "Closed"> {
  const workingHours = await getProviderWorkingHoursById(providerId);
  if (!workingHours) {
    throw new Error("No working hours available");
  }

  const [bookings, closedDates] = await Promise.all([
    bookedTimes(
      providerId,
      zonedDateTime(dateKey, "00:00"),
      zonedDateTime(addDaysToKey(dateKey, 1), "00:00")
    ),
    getProviderClosedDates(providerId),
  ]);

  return slotsForDay(dateKey, workingHours, closedDates, bookings, new Date());
}

/**
 * Is this exactly one of the provider's free slots? Checks working hours, closed dates,
 * other bookings and the past. `ignoreBookingId` lets a reschedule keep its own slot.
 */
export async function isFreeSlot(
  providerId: string,
  startAt: Date,
  ignoreBookingId?: string
): Promise<boolean> {
  const workingHours = await getProviderWorkingHoursById(providerId);
  if (!workingHours) return false;

  const dateKey = dateKeyOf(startAt);
  const bookingsQuery = db
    .select({ startAt: appoinmentsTable.startAt, endAt: appoinmentsTable.endAt })
    .from(appoinmentsTable)
    .where(
      and(
        eq(appoinmentsTable.providerId, providerId),
        ne(appoinmentsTable.status, "Cancelled"),
        gte(appoinmentsTable.startAt, zonedDateTime(dateKey, "00:00")),
        lt(appoinmentsTable.startAt, zonedDateTime(addDaysToKey(dateKey, 1), "00:00")),
        ...(ignoreBookingId ? [ne(appoinmentsTable.id, ignoreBookingId)] : [])
      )
    );
  const [bookings, closedDates] = await Promise.all([
    bookingsQuery,
    getProviderClosedDates(providerId),
  ]);

  const slots = slotsForDay(dateKey, workingHours, closedDates, bookings, new Date());
  return slots !== "Closed" && slots.some((s) => s.startAt.getTime() === startAt.getTime());
}

export type BookingRequest = {
  providerId: string;
  startAt: string;
  serviceId?: string;
};

export type BookingResult =
  | { ok: true; booking: { id: string; startAt: Date; endAt: Date } }
  | { ok: false; status: number; error: string };

/**
 * Books a slot for the signed in customer. Everything else comes from the database:
 * the customer from the session, the provider's details and the service from their rows,
 * and the slot must still be free.
 */
export async function bookAppointment(request: BookingRequest): Promise<BookingResult> {
  const user = await getCurrentUser({ withFullUser: true });
  if (!user) return { ok: false, status: 401, error: "Please sign in to book." };
  if (user.role !== "user") {
    return { ok: false, status: 403, error: "Only customer accounts can book." };
  }

  const startAt = new Date(request.startAt);
  if (Number.isNaN(startAt.getTime())) {
    return { ok: false, status: 400, error: "Invalid start time." };
  }
  const endAt = addMinutes(startAt, SLOT_MINUTES);

  const [provider] = await db
    .select({
      businessName: ProviderTable.businessName,
      serviceCategory: ProviderTable.serviceCategory,
    })
    .from(ProviderTable)
    .where(eq(ProviderTable.userId, request.providerId))
    .limit(1);
  if (!provider) return { ok: false, status: 404, error: "Provider not found." };

  let service: { id: string; name: string; price: number } | undefined;
  if (request.serviceId) {
    [service] = await db
      .select({
        id: servicesTable.id,
        name: servicesTable.name,
        price: servicesTable.price,
      })
      .from(servicesTable)
      .where(
        and(
          eq(servicesTable.id, request.serviceId),
          eq(servicesTable.providerId, request.providerId),
          eq(servicesTable.isActive, true)
        )
      )
      .limit(1);
    if (!service) return { ok: false, status: 400, error: "That service isn't available." };
  }

  if (!(await isFreeSlot(request.providerId, startAt))) {
    return { ok: false, status: 409, error: "That time is no longer available." };
  }

  let booking: { id: string; startAt: Date; endAt: Date };
  try {
    [booking] = await db
      .insert(appoinmentsTable)
      .values({
        providerId: request.providerId,
        customerId: user.id,
        startAt,
        endAt,
        status: "Pending",
        ...(service
          ? { serviceId: service.id, serviceName: service.name, servicePrice: service.price }
          : {}),
      })
      .returning({
        id: appoinmentsTable.id,
        startAt: appoinmentsTable.startAt,
        endAt: appoinmentsTable.endAt,
      });
  } catch (error) {
    console.error("Error booking appointment:", error);
    return { ok: false, status: 500, error: "Could not book this time." };
  }

  await Promise.all([
    notify({
      userId: request.providerId,
      type: "booking_new",
      actorId: user.id,
      actorName: user.name,
      appointmentId: booking.id,
      serviceName: service?.name,
      startAt,
    }),
    sendBookingReceivedEmail(user.email, {
      name: user.name,
      startAt: startAt.toISOString(),
      endAt: endAt.toISOString(),
      businessName: provider.businessName,
      serviceCategory: provider.serviceCategory,
      ...(service ? { serviceName: service.name } : {}),
    }),
  ]);

  return { ok: true, booking };
}
