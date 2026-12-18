import { ReschedulingSchema } from "@/app/(app)/book/[id]/schema";
import { isFreeSlot } from "@/app/(app)/book/actions/actions";
import { addMinutes } from "@/app/(app)/book/utils/helper";
import { db } from "@/drizzle/db";
import { appoinmentsTable, ProviderTable, UserTable } from "@/drizzle/schema";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/auth/currentUser";
import { sendRescheduledEmail } from "@/lib/mail";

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
    await db
      .update(appoinmentsTable)
      .set({ startAt: newStart, endAt: newEnd, status: "Pending", updatedAt: new Date() })
      .where(eq(appoinmentsTable.id, appointmentId));
  } catch (error) {
    console.error("Error rescheduling appointment:", error);
    return NextResponse.json({ error: "Error rescheduling appointment" }, { status: 500 });
  }

  await sendRescheduledEmail(appointment.customerEmail, {
    name: appointment.customerName,
    startAt: newStart.toISOString(),
    endAt: newEnd.toISOString(),
    businessName: appointment.businessName,
    serviceCategory: appointment.serviceCategory,
    ...(appointment.serviceName ? { serviceName: appointment.serviceName } : {}),
  });

  return NextResponse.json({ message: "Appointment rescheduled successfully" }, { status: 200 });
}
