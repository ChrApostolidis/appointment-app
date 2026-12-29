import { sendCancelledEmail } from "@/lib/mail";
import { db } from "@/drizzle/db";
import { appoinmentsTable, ProviderTable, UserTable } from "@/drizzle/schema";
import { and, eq, inArray, lte } from "drizzle-orm";

// Appointment statuses only move when a page asks, so these run before statuses are read.

/** One minute behind the clock, to account for any slight delays. */
const cutoffTime = () => new Date(Date.now() - 60_000);

export async function updateBookingsToCompleted() {
  await db
    .update(appoinmentsTable)
    .set({ status: "Completed", updatedAt: new Date() })
    .where(
      and(
        lte(appoinmentsTable.endAt, cutoffTime()),
        eq(appoinmentsTable.status, "Upcoming")
      )
    );
}

export async function updateExpiredPendingBookingsToCanceled() {
  // Only the call that changes a row gets it back, so two page loads can't both email about it.
  const cancelled = await db
    .update(appoinmentsTable)
    .set({ status: "Cancelled", cancelledBy: "system", updatedAt: new Date() })
    .where(
      and(
        lte(appoinmentsTable.startAt, cutoffTime()),
        eq(appoinmentsTable.status, "Pending")
      )
    )
    .returning({ id: appoinmentsTable.id });

  if (cancelled.length === 0) return;

  // Best effort: the status is already saved, so nothing here may fail the page.
  try {
    const bookings = await db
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
      .where(inArray(appoinmentsTable.id, cancelled.map((row) => row.id)));

    await Promise.all(
      bookings.map((appt) =>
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
  } catch (err) {
    console.error("Failed to email customers about expired bookings:", err);
  }
}
