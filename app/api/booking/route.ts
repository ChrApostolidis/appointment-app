import { BookingSchema } from "@/app/(app)/book/[id]/schema";
import { bookAppointment } from "@/app/(app)/book/actions/actions";
import { NextResponse } from "next/server";

// The customer comes from the session and everything else from the database,
// so the body only says who to book with, when, and which service.
export async function POST(req: Request) {
  const parsed = BookingSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid booking data" }, { status: 400 });
  }

  const result = await bookAppointment(parsed.data);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ booking: result.booking }, { status: 201 });
}
