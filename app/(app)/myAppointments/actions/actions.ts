"use server";

import { formatTime } from "@/app/(app)/book/utils/helper";
import { formatAppDate } from "@/lib/appTime";
import {
  updateBookingsToCompleted,
  updateExpiredPendingBookingsToCanceled,
} from "@/lib/appointmentStatus";
import { sendCancelledEmail, sendConfirmedEmail } from "@/lib/mail";
import { notify } from "@/lib/notifications";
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
  gt,
  inArray,
  or,
  type SQL,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { revalidatePath } from "next/cache";
import {
  CHANGE_NOTICE_HOURS,
  CancelSchema,
  changeCutoff,
  type Cancellation,
} from "../bookingRules";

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
  /** False once it has started. The demo screens leave it out. */
  canReschedule?: boolean;
  /** "tooLate" also stops rescheduling. Left out once it has started, and on the demo screens. */
  canCancel?: "yes" | "tooLate";
  cancellation?: Cancellation | null;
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
  cancellation: Cancellation | null;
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

function toCancellation(
  by: Cancellation["by"] | null,
  reason: string | null
): Cancellation | null {
  return by && { by, reason };
}

export async function getBookedAppointments(
  userId: string,
  options: AppointmentListOptions = {}
): Promise<PaginatedBookings> {
  if (!userId) {
    throw new Error("User ID is required to fetch appointments.");
  }
  await updateBookingsToCompleted();
  await updateExpiredPendingBookingsToCanceled();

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
          cancelledBy: appoinmentsTable.cancelledBy,
          cancelReason: appoinmentsTable.cancelReason,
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

    const now = new Date();
    const cutoff = changeCutoff();
    const appointments: Bookings[] = rows.map(({ cancelledBy, cancelReason, ...appointment }) => ({
      ...appointment,
      canCancel:
        appointment.startAt <= now
          ? undefined
          : appointment.status === "Upcoming" && appointment.startAt <= cutoff
            ? "tooLate"
            : "yes",
      cancellation: toCancellation(cancelledBy, cancelReason),
      canReschedule: appointment.startAt > now,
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
          cancelledBy: appoinmentsTable.cancelledBy,
          cancelReason: appoinmentsTable.cancelReason,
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

    const appointments: ProviderBookings[] = rows.map(({ cancelledBy, cancelReason, ...appointment }) => ({
      ...appointment,
      cancellation: toCancellation(cancelledBy, cancelReason),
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

/** What the emails and notifications about a booking need, for both sides. */
async function getBookingDetails(appointmentId: string) {
  const customer = alias(UserTable, "customer");
  const providerUser = alias(UserTable, "provider_user");
  const [booking] = await db
    .select({
      startAt: appoinmentsTable.startAt,
      endAt: appoinmentsTable.endAt,
      serviceName: appoinmentsTable.serviceName,
      customerId: appoinmentsTable.customerId,
      providerId: appoinmentsTable.providerId,
      customerName: customer.name,
      customerEmail: customer.email,
      providerName: providerUser.name,
      providerEmail: providerUser.email,
      businessName: ProviderTable.businessName,
      serviceCategory: ProviderTable.serviceCategory,
    })
    .from(appoinmentsTable)
    .innerJoin(customer, eq(appoinmentsTable.customerId, customer.id))
    .innerJoin(ProviderTable, eq(appoinmentsTable.providerId, ProviderTable.userId))
    .innerJoin(providerUser, eq(ProviderTable.userId, providerUser.id))
    .where(eq(appoinmentsTable.id, appointmentId))
    .limit(1);
  if (!booking) return null;

  return {
    ...booking,
    details: {
      startAt: booking.startAt.toISOString(),
      endAt: booking.endAt.toISOString(),
      businessName: booking.businessName,
      serviceCategory: booking.serviceCategory,
      ...(booking.serviceName ? { serviceName: booking.serviceName } : {}),
    },
  };
}

/** Best effort: the booking is already cancelled, so nothing here may fail the action. */
async function tellOtherSideAboutCancel(
  appointmentId: string,
  by: "customer" | "provider",
  message: string | null
) {
  try {
    const booking = await getBookingDetails(appointmentId);
    if (!booking) return;
    const { details, customerId, providerId, customerName, businessName } = booking;
    const byCustomer = by === "customer";
    const notification = notify({
      userId: byCustomer ? providerId : customerId,
      type: "booking_cancelled",
      actorId: byCustomer ? customerId : providerId,
      actorName: byCustomer ? customerName : businessName,
      appointmentId,
      serviceName: booking.serviceName,
      startAt: booking.startAt,
    });

    const email = byCustomer
      ? sendCancelledEmail(booking.providerEmail, {
          ...details,
          name: booking.providerName,
          customerName,
          reason: `${customerName} cancelled their booking with you`,
          message,
        })
      : sendCancelledEmail(booking.customerEmail, {
          ...details,
          name: customerName,
          reason: `unfortunately ${businessName} cancelled your appointment`,
          message,
        });
    await Promise.all([notification, email]);
  } catch (err) {
    console.error("Failed to tell the other side about a cancelled booking:", err);
  }
}

/**
 * Cancels one of the signed in user's own bookings, as its customer or its provider.
 * The id alone is never enough: the booking must be theirs and still open to cancelling.
 * Returns why it was refused, and throws only when saving failed.
 */
export async function cancelBooking(
  appointmentId: string,
  reason?: string
): Promise<{ error?: string }> {
  const user = await getCurrentUser();
  if (!user || (user.role !== "user" && user.role !== "provider")) {
    return { error: "Sign in again to cancel this booking." };
  }
  const parsed = CancelSchema.safeParse({ appointmentId, reason });
  if (!parsed.success) return { error: "Check the reason and try again." };

  const by = user.role === "provider" ? "provider" : "customer";
  const own = and(
    eq(appoinmentsTable.id, parsed.data.appointmentId),
    eq(by === "provider" ? appoinmentsTable.providerId : appoinmentsTable.customerId, user.id)
  );
  const cancellable =
    by === "provider"
      ? and(
          inArray(appoinmentsTable.status, ["Pending", "Upcoming"]),
          gt(appoinmentsTable.endAt, new Date())
        )
      : or(
          and(eq(appoinmentsTable.status, "Pending"), gt(appoinmentsTable.startAt, new Date())),
          and(eq(appoinmentsTable.status, "Upcoming"), gt(appoinmentsTable.startAt, changeCutoff()))
        );

  try {
    const updated = await db
      .update(appoinmentsTable)
      .set({
        status: "Cancelled",
        cancelledBy: by,
        cancelReason: parsed.data.reason,
        updatedAt: new Date(),
      })
      .where(and(own, cancellable))
      .returning({ id: appoinmentsTable.id });

    if (updated.length === 0) {
      const [booking] = await db
        .select({ status: appoinmentsTable.status, startAt: appoinmentsTable.startAt })
        .from(appoinmentsTable)
        .where(own)
        .limit(1);
      const isLate =
        by === "customer" && booking?.status === "Upcoming" && booking.startAt > new Date();
      return {
        error: isLate
          ? `Confirmed bookings can be cancelled until ${CHANGE_NOTICE_HOURS} hours before they start.`
          : "This booking can no longer be cancelled.",
      };
    }
  } catch (err) {
    console.error("Failed to cancel booking:", err);
    throw new Error("Could not cancel booking");
  }

  revalidatePath("/myAppointments");
  await tellOtherSideAboutCancel(parsed.data.appointmentId, by, parsed.data.reason);
  return {};
}

/** Best effort: the status is already saved, so nothing here may fail the action. */
async function tellCustomerAboutConfirm(appointmentId: string) {
  try {
    const booking = await getBookingDetails(appointmentId);
    if (!booking) return;
    await Promise.all([
      notify({
        userId: booking.customerId,
        type: "booking_confirmed",
        actorId: booking.providerId,
        actorName: booking.businessName,
        appointmentId,
        serviceName: booking.serviceName,
        startAt: booking.startAt,
      }),
      sendConfirmedEmail(booking.customerEmail, {
        ...booking.details,
        name: booking.customerName,
      }),
    ]);
  } catch (err) {
    console.error("Failed to tell the customer about their confirmed booking:", err);
  }
}

/** Confirms one of the signed in provider's own pending bookings. */
export async function confirmBooking(appointmentId: string) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "provider") throw new Error("Not allowed");

    const updated = await db
      .update(appoinmentsTable)
      .set({ status: "Upcoming", updatedAt: new Date() })
      .where(
        and(
          eq(appoinmentsTable.id, appointmentId),
          eq(appoinmentsTable.providerId, user.id),
          eq(appoinmentsTable.status, "Pending")
        )
      )
      .returning({ id: appoinmentsTable.id });

    if (updated.length === 0) throw new Error("Booking not found");
    revalidatePath("/myAppointments");
    await tellCustomerAboutConfirm(appointmentId);
  } catch (err) {
    console.error("Failed to confirm booking:", err);
    throw new Error("Could not confirm booking");
  }
}
