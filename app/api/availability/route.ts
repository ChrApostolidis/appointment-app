import { NextResponse } from "next/server";
import { getAvailableAppointments } from "@/app/(app)/book/actions/actions";
import { dateKeyOf, isDateKey } from "@/lib/appTime";


export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const providerId = searchParams.get("providerId");
  const dateISO = searchParams.get("date");

  if (!providerId || !dateISO) {
    return NextResponse.json(
      { error: "providerId and date are required" },
      { status: 400 }
    );
  }

  // The page sends the calendar day as "YYYY-MM-DD". An ISO timestamp from a page loaded
  // before that change still works: it is read as the day it falls on in Greece.
  let dateKey: string;
  if (isDateKey(dateISO)) {
    dateKey = dateISO;
  } else {
    const parsed = new Date(dateISO);
    if (Number.isNaN(parsed.getTime())) {
      return NextResponse.json({ error: "Invalid date" }, { status: 400 });
    }
    dateKey = dateKeyOf(parsed);
  }

  try {
    const slots = await getAvailableAppointments(dateKey, providerId);

    if (slots === "Closed") {
      return NextResponse.json({ slots: "Closed" });
    }

    const serialized = slots.map((slot) => ({
      startAt: slot.startAt.toISOString(),
      endAt: slot.endAt.toISOString(),
    }));
    return NextResponse.json({ slots: serialized });
  } catch (error) {
    console.error("Availability fetch failed", error);
    return NextResponse.json(
      { error: "Failed to load availability" },
      { status: 500 }
    );
  }

}