import { BookingSchema } from "@/app/(app)/book/[id]/schema";
import { bookAppointment } from "@/app/(app)/book/actions/actions";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { startAt, endAt, providerId, customerId, businessName, serviceCategory, serviceId, serviceName } = await req.json();

  if (!providerId || !customerId || !startAt || !endAt || !businessName || !serviceCategory) {
    return NextResponse.json(
      { error: "providerId, customerId,startAt,businessName, serviceCategory and endAt are required" },
      { status: 400 }
    );
  }

  const parsed = BookingSchema.safeParse({
    providerId,
    customerId,
    startAt,
    endAt,
    businessName,
    serviceCategory,
    serviceId,
    serviceName,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid booking data", details: parsed.error },
      { status: 400 }
    );
  }

  try {
    const booking = await bookAppointment(parsed.data);
    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    console.error("Error creating booking:", error);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}
