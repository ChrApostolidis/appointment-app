import { ReschedulingSchema } from "@/app/(app)/book/[id]/schema";
import { isFreeSlot } from "@/app/(app)/book/actions/actions";
import { addMinutes } from "@/app/(app)/book/utils/helper";
import { changeCutoff, CHANGE_NOTICE_HOURS } from "@/app/(app)/myAppointments/bookingRules";
import { db } from "@/drizzle/db";
import { appoinmentsTable, ProviderTable, UserTable } from "@/drizzle/schema";
import { NextResponse } from "next/server";
import { and, eq, gt, or } from "drizzle-orm";
import { getCurrentUser } from "@/auth/currentUser";
import { sendRescheduledEmail } from "@/lib/mail";
import { notify } from "@/lib/notifications";

const SLOT_MINUTES = 60;

export async function POST(req: Request) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = ReschedulingSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid booking data" }, { status: 400 });
  }
  const { appointmentId } = parsed.data;

  const [appointment] = await db
    .select({
      customerId: appoinmentsTable.customerId,
      providerId: appoinmentsTable.providerId,
      status: appoinmentsTable.status,
      startAt: appoinmentsTable.startAt,
      serviceName: appoinmentsTable.serviceName,
      customerEmail: UserTable.email,
      customerName: UserTable.name,
      businessName: ProviderTable.businessName,
      serviceCategory: ProviderTable.serviceCategory,
    })
    .from(appoinmentsTable)
    .innerJoin(UserTable, eq(appoinmentsTable.customerId, UserTable.id))
    .innerJoin(ProviderTable, eq(appoinmentsTable.providerId, ProviderTable.userId))
    .where(eq(appoinmentsTable.id, appointmentId))
    .limit(1);

  if (!appointment) {
    return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
  }
  if (appointment.customerId !== currentUser.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (appointment.status !== "Pending" && appointment.status !== "Upcoming") {
    return NextResponse.json(
      { error: "Only pending or upcoming appointments can be rescheduled" },
      { status: 409 }
    );
  }
  if (appointment.startAt <= new Date()) {
    return NextResponse.json(
      { error: "This appointment has already started, so it can't be rescheduled" },
      { status: 409 }
    );
  }

  if (appointment.status === "Upcoming" && appointment.startAt <= changeCutoff()) {
    return NextResponse.json(
      {
        error: `Confirmed bookings can be rescheduled until ${CHANGE_NOTICE_HOURS} hours before they start`,
      },
      { status: 409 }
    );
  }

  // The new time must be one of the provider's free slots, and the end is always one slot later.
  const newStart = new Date(parsed.data.startAt);
  const newEnd = addMinutes(newStart, SLOT_MINUTES);
  if (!(await isFreeSlot(appointment.providerId, newStart, appointmentId))) {
    return NextResponse.json(
      { error: "The selected time slot is no longer available" },
      { status: 409 }
    );
  }

  try {
    // Checked again in the update: the appointment may have started or changed since it was read.
    const updated = await db
      .update(appoinmentsTable)
      .set({ startAt: newStart, endAt: newEnd, status: "Pending", updatedAt: new Date() })
      .where(
        and(
          eq(appoinmentsTable.id, appointmentId),
          or(
            and(eq(appoinmentsTable.status, "Pending"), gt(appoinmentsTable.startAt, new Date())),
            and(eq(appoinmentsTable.status, "Upcoming"), gt(appoinmentsTable.startAt, changeCutoff()))
          )
        )
      )
      .returning({ id: appoinmentsTable.id });

    if (updated.length === 0) {
      return NextResponse.json(
        { error: "This appointment can no longer be rescheduled" },
        { status: 409 }
      );
    }
  } catch (error) {
    console.error("Error rescheduling appointment:", error);
    return NextResponse.json({ error: "Error rescheduling appointment" }, { status: 500 });
  }

  await Promise.all([
    notify({
      userId: appointment.providerId,
      type: "booking_rescheduled",
      actorId: appointment.customerId,
      actorName: appointment.customerName,
      appointmentId,
      serviceName: appointment.serviceName,
      startAt: newStart,
    }),
    sendRescheduledEmail(appointment.customerEmail, {
      name: appointment.customerName,
      startAt: newStart.toISOString(),
      endAt: newEnd.toISOString(),
      businessName: appointment.businessName,
      serviceCategory: appointment.serviceCategory,
      ...(appointment.serviceName ? { serviceName: appointment.serviceName } : {}),
    }),
  ]);

  return NextResponse.json({ message: "Appointment rescheduled successfully" }, { status: 200 });
}
