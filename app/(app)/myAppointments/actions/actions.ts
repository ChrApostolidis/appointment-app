"use server";

import { formatTime } from "@/app/(app)/book/utils/helper";
import { formatAppDate } from "@/lib/appTime";
import { sendCancelledEmail, sendConfirmedEmail } from "@/lib/mail";
import { getCurrentUser } from "@/auth/currentUser";
import { db } from "@/drizzle/db";
import {
  appoinmentsTable,
  logoInfoTable,
  ProviderTable,
  UserTable,
} from "@/drizzle/schema";
import {
  and,
  asc,
  count,
  desc,
  eq,
  inArray,
  lte,
  type SQL,
} from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type Bookings = {
  startAt: string;
  endAt: string;
  appointmentId: string;
  status: string;
  providerId: string;
  businessName: string;
  serviceCategory: string;
  serviceName: string | null;
  name: string;
  location: string;
  logoUrl: string | null;
  date: string;
};

export type ProviderBookings = {
  startAt: string;
  endAt: string;
  appointmentId: string;
  email: string;
  name: string;
  status: string;
  serviceName: string | null;
  location: string;
  date: string;
};

export type AppointmentStatusTab =
  | "All"
  | "Pending"
  | "Upcoming"
  | "Completed"
  | "Cancelled";

export type StatusCounts = Record<AppointmentStatusTab, number>;

export type AppointmentListOptions = {
  status?: AppointmentStatusTab;
  page?: number;
  pageSize?: number;
};

export type PaginatedBookings = {
  appointments: Bookings[];
  totalCount: number;
  statusCounts: StatusCounts;
  /** The tab these appointments belong to (picked from the counts when none was asked for). */
  tab: AppointmentStatusTab;
};

export type PaginatedProviderBookings = {
  appointments: ProviderBookings[];
  totalCount: number;
  statusCounts: StatusCounts;
  /** The tab these appointments belong to (picked from the counts when none was asked for). */
  tab: AppointmentStatusTab;
};

const ARCHIVE_TABS: ReadonlySet<AppointmentStatusTab> = new Set([
  "Completed",
  "Cancelled",
]);

/** With no tab asked for, open on the first of these that has appointments, else "All". */
const DEFAULT_TAB_ORDER: readonly AppointmentStatusTab[] = [
  "Pending",
  "Upcoming",
  "Completed",
  "Cancelled",
];

function pickDefaultTab(counts: StatusCounts): AppointmentStatusTab {
  return DEFAULT_TAB_ORDER.find((tab) => counts[tab] > 0) ?? "All";
}

function normalizeOptions(options: AppointmentListOptions) {
  const status = options.status;
  const page = Math.max(1, Math.floor(options.page ?? 1));
  const pageSize = Math.max(1, Math.min(50, Math.floor(options.pageSize ?? 8)));
  return { status, page, pageSize, offset: (page - 1) * pageSize };
}

function buildStatusCounts(
  rows: { status: string; total: number }[]
): StatusCounts {
  const counts: StatusCounts = {
    All: 0,
    Pending: 0,
    Upcoming: 0,
    Completed: 0,
    Cancelled: 0,
  };
  for (const row of rows) {
    counts.All += row.total;
    if (row.status in counts) {
      counts[row.status as AppointmentStatusTab] += row.total;
    }
  }
  return counts;
}

export async function getBookedAppointments(
  userId: string,
  options: AppointmentListOptions = {}
): Promise<PaginatedBookings> {
  if (!userId) {
    throw new Error("User ID is required to fetch appointments.");
  }
  updateBookingsToCompleted();
  updateExpiredPendingBookingsToCanceled();

  const { status, pageSize, offset } = normalizeOptions(options);

  const customerScope = eq(appoinmentsTable.customerId, userId);
  const countsQuery = () =>
    db
      .select({ status: appoinmentsTable.status, total: count() })
      .from(appoinmentsTable)
      .where(customerScope)
      .groupBy(appoinmentsTable.status);

  try {
    // No tab asked for: load the counts first, then open the first tab that has appointments.
    const knownCounts = status ? null : buildStatusCounts(await countsQuery());
    const tab = status ?? pickDefaultTab(knownCounts!);
    const filtered =
      tab === "All"
        ? customerScope
        : (and(customerScope, eq(appoinmentsTable.status, tab)) as SQL);
    const orderClause = ARCHIVE_TABS.has(tab)
      ? desc(appoinmentsTable.startAt)
      : asc(appoinmentsTable.startAt);

    const [rows, totalRow, countsRows] = await Promise.all([
      db
        .select({
          appointmentId: appoinmentsTable.id,
          startAt: appoinmentsTable.startAt,
          endAt: appoinmentsTable.endAt,
          status: appoinmentsTable.status,
          providerId: ProviderTable.userId,
          businessName: ProviderTable.businessName,
          serviceCategory: ProviderTable.serviceCategory,
          serviceName: appoinmentsTable.serviceName,
          name: UserTable.name,
          location: ProviderTable.location,
          logoUrl: logoInfoTable.logoUrl,
        })
        .from(appoinmentsTable)
        .innerJoin(
          ProviderTable,
          eq(appoinmentsTable.providerId, ProviderTable.userId)
        )
        .innerJoin(UserTable, eq(ProviderTable.userId, UserTable.id))
        .leftJoin(
          logoInfoTable,
          eq(ProviderTable.logoId, logoInfoTable.logoId)
        )
        .where(filtered)
        .orderBy(orderClause)
        .limit(pageSize)
        .offset(offset),
      db
        .select({ total: count() })
        .from(appoinmentsTable)
        .where(filtered),
      knownCounts ? null : countsQuery(),
    ]);

    const appointments: Bookings[] = rows.map((appointment) => ({
      ...appointment,
      startAt: formatTime(appointment.startAt),
      endAt: formatTime(appointment.endAt),
      date: formatAppDate(appointment.startAt),
    }));

    return {
      appointments,
      totalCount: totalRow[0]?.total ?? 0,
      statusCounts: knownCounts ?? buildStatusCounts(countsRows ?? []),
      tab,
    };
  } catch (err) {
    console.error("Failed to fetch appointments:", err);
    throw new Error("Could not load appointments");
  }
}

export async function getBookedAppointmentsForProvider(
  userId: string,
  options: AppointmentListOptions = {}
): Promise<PaginatedProviderBookings> {
  if (!userId) {
    throw new Error("User ID is required to fetch appointments.");
  }
  await updateBookingsToCompleted();
  await updateExpiredPendingBookingsToCanceled();

  const { status, pageSize, offset } = normalizeOptions(options);

  const providerScope = eq(appoinmentsTable.providerId, userId);
  const countsQuery = () =>
    db
      .select({ status: appoinmentsTable.status, total: count() })
      .from(appoinmentsTable)
      .where(providerScope)
      .groupBy(appoinmentsTable.status);

  try {
    // No tab asked for: load the counts first, then open the first tab that has appointments.
    const knownCounts = status ? null : buildStatusCounts(await countsQuery());
    const tab = status ?? pickDefaultTab(knownCounts!);
    const filtered =
      tab === "All"
        ? providerScope
        : (and(providerScope, eq(appoinmentsTable.status, tab)) as SQL);
    const orderClause = ARCHIVE_TABS.has(tab)
      ? desc(appoinmentsTable.startAt)
      : asc(appoinmentsTable.startAt);

    const [rows, totalRow, countsRows] = await Promise.all([
      db
        .select({
          appointmentId: appoinmentsTable.id,
          startAt: appoinmentsTable.startAt,
          endAt: appoinmentsTable.endAt,
          name: UserTable.name,
          email: UserTable.email,
          status: appoinmentsTable.status,
          serviceName: appoinmentsTable.serviceName,
          location: ProviderTable.location,
        })
        .from(appoinmentsTable)
        .innerJoin(UserTable, eq(appoinmentsTable.customerId, UserTable.id))
        .innerJoin(ProviderTable, eq(appoinmentsTable.providerId, ProviderTable.userId))
        .where(filtered)
        .orderBy(orderClause)
        .limit(pageSize)
        .offset(offset),
      db
        .select({ total: count() })
        .from(appoinmentsTable)
        .where(filtered),
      knownCounts ? null : countsQuery(),
    ]);

    const appointments: ProviderBookings[] = rows.map((appointment) => ({
      ...appointment,
      startAt: formatTime(appointment.startAt),
      endAt: formatTime(appointment.endAt),
      date: formatAppDate(appointment.startAt),
    }));

    return {
      appointments,
      totalCount: totalRow[0]?.total ?? 0,
      statusCounts: knownCounts ?? buildStatusCounts(countsRows ?? []),
      tab,
    };
  } catch (err) {
    console.error("Failed to fetch appointments:", err);
    throw new Error("Could not load appointments");
  }
}

/**
 * Moves one of the signed in provider's own bookings to a new status.
 * The id alone is never enough: the booking must belong to them and be in an allowed status.
 */
async function setOwnBookingStatus(
  appointmentId: string,
  to: "Cancelled" | "Upcoming",
  from: ("Pending" | "Upcoming")[]
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "provider") throw new Error("Not allowed");

  const updated = await db
    .update(appoinmentsTable)
    .set({ status: to, updatedAt: new Date() })
    .where(
      and(
        eq(appoinmentsTable.id, appointmentId),
        eq(appoinmentsTable.providerId, user.id),
        inArray(appoinmentsTable.status, from)
      )
    )
    .returning({ id: appoinmentsTable.id });

  if (updated.length === 0) throw new Error("Booking not found");
  revalidatePath("/myAppointments");
  await emailCustomerAboutStatus(appointmentId, to);
}

/** Best effort: the status is already saved, so nothing here may fail the action. */
async function emailCustomerAboutStatus(
  appointmentId: string,
  status: "Cancelled" | "Upcoming"
) {
  try {
    const [booking] = await db
      .select({
        startAt: appoinmentsTable.startAt,
        endAt: appoinmentsTable.endAt,
        email: UserTable.email,
        name: UserTable.name,
        businessName: ProviderTable.businessName,
        serviceCategory: ProviderTable.serviceCategory,
        serviceName: appoinmentsTable.serviceName,
      })
      .from(appoinmentsTable)
      .innerJoin(UserTable, eq(appoinmentsTable.customerId, UserTable.id))
      .innerJoin(ProviderTable, eq(appoinmentsTable.providerId, ProviderTable.userId))
      .where(eq(appoinmentsTable.id, appointmentId))
      .limit(1);
    if (!booking) return;

    const details = {
      name: booking.name,
      startAt: booking.startAt.toISOString(),
      endAt: booking.endAt.toISOString(),
      businessName: booking.businessName,
      serviceCategory: booking.serviceCategory,
      ...(booking.serviceName ? { serviceName: booking.serviceName } : {}),
    };

    if (status === "Upcoming") {
      await sendConfirmedEmail(booking.email, details);
    } else {
      await sendCancelledEmail(booking.email, {
        ...details,
        reason: `unfortunately ${booking.businessName} cancelled your appointment`,
      });
    }
  } catch (err) {
    console.error("Failed to email the customer about their booking:", err);
  }
}

export async function cancelBooking(appointmentId: string) {
  try {
    await setOwnBookingStatus(appointmentId, "Cancelled", ["Pending", "Upcoming"]);
  } catch (err) {
    console.error("Failed to cancel booking:", err);
    throw new Error("Could not cancel booking");
  }
}

export async function confirmBooking(appointmentId: string) {
  try {
    await setOwnBookingStatus(appointmentId, "Upcoming", ["Pending"]);
  } catch (err) {
    console.error("Failed to confirm booking:", err);
    throw new Error("Could not confirm booking");
  }
}

export async function updateBookingsToCompleted() {
  const cutoff = new Date(Date.now() - 60_000); // current time minus 1 minute to account for any slight delays
  await db
    .update(appoinmentsTable)
    .set({ status: "Completed", updatedAt: new Date() })
    .where(
      and(
        lte(appoinmentsTable.startAt, cutoff),
        inArray(appoinmentsTable.status, ["Upcoming"])
      )
    );
}

export async function updateExpiredPendingBookingsToCanceled() {
  const cutoff = new Date(Date.now() - 60_000);

  const expired = await db
    .select({
      startAt: appoinmentsTable.startAt,
      endAt: appoinmentsTable.endAt,
      email: UserTable.email,
      name: UserTable.name,
      businessName: ProviderTable.businessName,
      serviceCategory: ProviderTable.serviceCategory,
      serviceName: appoinmentsTable.serviceName,
    })
    .from(appoinmentsTable)
    .innerJoin(UserTable, eq(appoinmentsTable.customerId, UserTable.id))
    .innerJoin(ProviderTable, eq(appoinmentsTable.providerId, ProviderTable.userId))
    .where(
      and(
        lte(appoinmentsTable.startAt, cutoff),
        eq(appoinmentsTable.status, "Pending")
      )
    );

  if (expired.length === 0) return;

  await db
    .update(appoinmentsTable)
    .set({ status: "Cancelled", updatedAt: new Date() })
    .where(
      and(
        lte(appoinmentsTable.startAt, cutoff),
        eq(appoinmentsTable.status, "Pending")
      )
    );

  await Promise.all(
    expired.map((appt) =>
      sendCancelledEmail(appt.email, {
        name: appt.name,
        startAt: appt.startAt.toISOString(),
        endAt: appt.endAt.toISOString(),
        businessName: appt.businessName,
        serviceCategory: appt.serviceCategory,
        ...(appt.serviceName ? { serviceName: appt.serviceName } : {}),
      })
    )
  );
}
