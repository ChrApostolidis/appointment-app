"use server";

import { db } from "@/drizzle/db";
import {
  appoinmentsTable,
  logoInfoTable,
  ProviderHoursTable,
  ProviderTable,
} from "@/drizzle/schema";
import { and, eq, gte, lt } from "drizzle-orm";
import {
  addDays,
  addMinutes,
  buildDayWindow,
  overlaps,
  startOfDay,
} from "../utils/helper";
import {
  getProviderClosedDates,
  getProviderWorkingHoursById,
} from "@/app/(app)/profile/actions/profileActions";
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
};

export async function getProviderById(
  providerId: string
): Promise<singleProvider | null> {
  try {
    const provider = await db
      .select({
        businessName: ProviderTable.businessName,
        serviceCategory: ProviderTable.serviceCategory,
        description: ProviderTable.description,
        location: ProviderTable.location,
        logoUrl: logoInfoTable.logoUrl,
      })

      .from(ProviderTable)

      .leftJoin(logoInfoTable, eq(ProviderTable.logoId, logoInfoTable.logoId))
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

  filteredProviders = await Promise.all(
    filteredProviders.map(async (provider) => {
      try {
        const slot = await getNextAvailableSlot(provider.userId);
        return { ...provider, nextSlotLabel: slot ? formatSlot(slot.startAt) : null };
      } catch (error) {
        console.error("Error fetching next slot:", error);
        return { ...provider, nextSlotLabel: null };
      }
    })
  );

  return { filteredProviders, totalCount };
}

export async function getNextAvailableSlot(
  providerId: string
): Promise<{ startAt: Date; endAt: Date } | undefined> {
  const workingHours = await getProviderWorkingHoursById(providerId);

  if (!workingHours) {
    return undefined;
  }

  const now = new Date();
  const windowEnd = addDays(now, 30);

  const [bookings, closedDates] = await Promise.all([
    db
      .select({
        startAt: appoinmentsTable.startAt,
        endAt: appoinmentsTable.endAt,
      })
      .from(appoinmentsTable)
      .where(
        and(
          eq(appoinmentsTable.providerId, providerId),
          gte(appoinmentsTable.startAt, now),
          lt(appoinmentsTable.startAt, windowEnd)
        )
      ),
    getProviderClosedDates(providerId),
  ]);

  let cursor = startOfDay(now);
  for (cursor < windowEnd; (cursor = addDays(cursor, 1)); ) {
    const weekdayKey = cursor
      .toLocaleDateString("en-US", { weekday: "long" })
      .toLowerCase(); // return "monday", "tuesday", etc.
    const entry = workingHours[weekdayKey];
    if (!entry || !entry.enabled) {
      continue; // Provider is closed on this day
    }

    const dateStr = cursor.toISOString().slice(0, 10);
    if (closedDates.includes(dateStr)) {
      continue; // Provider has a specific closure on this date
    }

    const { start, end } = buildDayWindow(cursor, entry); // returns timestaps
    const slotDuration = 60; // in minutes

    for (
      let slotStart = new Date(start);
      addMinutes(slotStart, slotDuration) <= end;
      slotStart = addMinutes(slotStart, slotDuration)
    ) {
      const slotEnd = addMinutes(slotStart, slotDuration);
      const hasConflict = bookings.some((b) => overlaps(slotStart, slotEnd, b));
      if (!hasConflict && slotEnd > now) {
        return { startAt: slotStart, endAt: slotEnd };
      }
    }
  }
  return undefined;
}

export type AppointmentSlot = {
  startAt: Date;
  endAt: Date;
};

export async function getAvailableAppointments(
  selectedDate: Date | undefined,
  providerId: string
): Promise<AppointmentSlot[] | "Closed"> {
  const workingHours = await getProviderWorkingHoursById(providerId);

  if (!workingHours) {
    throw new Error("No working hours available");
  }

  if (!selectedDate) {
    throw new Error("No date selected");
  }

  const now = new Date();

  const startOfDay = new Date(selectedDate);
  startOfDay.setHours(6, 0, 0, 0);

  const endOfDay = new Date(selectedDate);
  endOfDay.setHours(21, 0, 0, 0);

  const bookings = await db
    .select({
      startAt: appoinmentsTable.startAt,
      endAt: appoinmentsTable.endAt,
    })
    .from(appoinmentsTable)
    .where(
      and(
        eq(appoinmentsTable.providerId, providerId),
        gte(appoinmentsTable.startAt, startOfDay),
        lt(appoinmentsTable.startAt, endOfDay)
      )
    );

  // find weekday (monday, tuesday, etc.)
  const weekdayKey = startOfDay
    .toLocaleDateString("en-US", { weekday: "long" })
    .toLowerCase();

  const entry = workingHours[weekdayKey];
  if (!entry || !entry.enabled) {
    return "Closed"; // Provider is not working that day
  }

  const closedDates = await getProviderClosedDates(providerId);
  const dateStr = startOfDay.toISOString().slice(0, 10);
  if (closedDates.includes(dateStr)) {
    return "Closed";
  }

  const { start, end } = buildDayWindow(startOfDay, entry); // returns timestaps
  const slotDuration = 60; // in minutes
  const isSelectedDayToday = startOfDay.toDateString() === now.toDateString();

  const slots: AppointmentSlot[] = [];

  for (
    let slotStart = new Date(start);
    addMinutes(slotStart, slotDuration) <= end;
    slotStart = addMinutes(slotStart, slotDuration)
  ) {
    const slotEnd = addMinutes(slotStart, slotDuration);
    if (isSelectedDayToday && slotStart <= now) {
      continue; // Skip slots that have already started today
    }
    const hasConflict = bookings.some((b) => overlaps(slotStart, slotEnd, b));
    if (!hasConflict) {
      slots.push({ startAt: slotStart, endAt: slotEnd });
    }
  }
  return slots;
}

export type AppointmentData = {
  providerId: string;
  customerId: string;
  startAt: string;
  endAt: string;
  businessName: string;
  serviceCategory: string;
  serviceId?: string;
  serviceName?: string;
};

export async function bookAppointment(appointmentData: AppointmentData) {
  const {
    providerId,
    customerId,
    startAt,
    endAt,
    businessName,
    serviceCategory,
    serviceId,
    serviceName,
  } = appointmentData;

  try {
    await db
      .insert(appoinmentsTable)
      .values({
        providerId,
        customerId,
        startAt: new Date(startAt),
        endAt: new Date(endAt),
        status: "Pending",
        ...(serviceId ? { serviceId } : {}),
        ...(serviceName ? { serviceName } : {}),
      })
      .returning({
        id: appoinmentsTable.id,
        startAt: appoinmentsTable.startAt,
        endAt: appoinmentsTable.endAt,
      });
  } catch (error) {
    console.error("Error booking appointment:", error);
    throw new Error("Error booking appointment");
  }

  const userData = await getCurrentUser({ withFullUser: true });
  const email = userData?.email;
  if (!email) {
    console.error("No user email found for booking notification");
    return;
  }

  const name = userData?.name;
  if (!name) {
    console.error("No user name found for booking notification");
    return;
  }
  
  try {
    await fetch(
      new URL(
        "/api/notificationBooking",
        process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
      ).toString(),
      {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          startAt,
          endAt,
          businessName,
          serviceCategory,
          ...(serviceName ? { serviceName } : {}),
        }),
      }
    );
  } catch (error) {
    console.error("Error sending booking notification:", error);
  }
}

function formatSlot(d: Date) {
  const day = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(d);
  const time = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
  return `${day.replace(/^(\w+) /, "$1, ")}, ${time}`;
}
