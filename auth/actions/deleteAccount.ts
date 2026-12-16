"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, asc, eq, gt, inArray, or } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { DeleteObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { Resend } from "resend";
import { db } from "@/drizzle/db";
import { appoinmentsTable, conversationsTable, logoInfoTable, ProviderTable, UserTable } from "@/drizzle/schema";
import AppointmentAutoCancelled from "@/app/emails/AppointmentAutoCancelled";
import { getCurrentUser } from "../currentUser";
import { comparePasswords } from "../core/passwordHasher";
import { removeUserFromSession } from "../core/session";

const resend = new Resend(process.env.RESEND_API_KEY);

const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const ACTIVE_STATUSES = ["Upcoming", "Pending"];

/** Bookings that have not happened yet and are not cancelled, on either side of the user. */
function upcomingFor(userId: string) {
  return and(
    or(eq(appoinmentsTable.customerId, userId), eq(appoinmentsTable.providerId, userId)),
    inArray(appoinmentsTable.status, ACTIVE_STATUSES),
    gt(appoinmentsTable.startAt, new Date())
  );
}

export type UpcomingBooking = {
  id: string;
  /** The person on the other side: the business for a customer, the customer for a provider. */
  otherName: string;
  /** The provider's user id, so a customer can start a conversation. */
  providerId: string;
  conversationId: string | null;
  whenLabel: string;
};

function formatWhen(d: Date) {
  const day = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" }).format(d);
  const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
  return `${day.replace(/^(\w+) /, "$1, ")}, ${time}`;
}

/** The signed-in user's bookings that deleting the account would cancel, soonest first. */
export async function getUpcomingBookings(): Promise<UpcomingBooking[]> {
  const user = await getCurrentUser();
  if (!user) return [];
  const customer = alias(UserTable, "customer");
  const rows = await db
    .select({
      id: appoinmentsTable.id,
      startAt: appoinmentsTable.startAt,
      customerId: appoinmentsTable.customerId,
      providerId: appoinmentsTable.providerId,
      customerName: customer.name,
      businessName: ProviderTable.businessName,
      conversationId: conversationsTable.id,
    })
    .from(appoinmentsTable)
    .innerJoin(customer, eq(appoinmentsTable.customerId, customer.id))
    .innerJoin(ProviderTable, eq(appoinmentsTable.providerId, ProviderTable.userId))
    .leftJoin(
      conversationsTable,
      and(
        eq(conversationsTable.customerId, appoinmentsTable.customerId),
        eq(conversationsTable.providerId, appoinmentsTable.providerId)
      )
    )
    .where(upcomingFor(user.id))
    .orderBy(asc(appoinmentsTable.startAt));

  return rows.map((r) => ({
    id: r.id,
    otherName: r.customerId === user.id ? r.businessName : r.customerName,
    providerId: r.providerId,
    conversationId: r.conversationId,
    whenLabel: formatWhen(r.startAt),
  }));
}

/** The S3 key of a logo this app uploaded, or null for anything else (seeded images, other hosts). */
function uploadedLogoKey(logoUrl: string) {
  const bucket = process.env.AWS_BUCKET_NAME;
  if (!bucket) return null;
  const prefix = `https://${bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/`;
  if (!logoUrl.startsWith(prefix)) return null;
  const key = logoUrl.slice(prefix.length);
  // Upload keys are 32 random bytes in hex.
  return /^[a-f0-9]{64}$/.test(key) ? key : null;
}

export async function deleteAccount(password: string): Promise<string | undefined> {
  const current = await getCurrentUser();
  if (!current) return "You are signed out. Sign in and try again.";

  const user = await db.query.UserTable.findFirst({
    columns: { id: true, name: true, password: true, salt: true },
    where: eq(UserTable.id, current.id),
  });
  if (!user) return "We couldn't find your account.";

  const correct = await comparePasswords({ hashedPassword: user.password, password, salt: user.salt });
  if (!correct) return "Incorrect password";

  // Read what the cleanup needs before the rows are gone.
  const customer = alias(UserTable, "customer");
  const providerUser = alias(UserTable, "provider_user");
  const upcoming = await db
    .select({
      startAt: appoinmentsTable.startAt,
      endAt: appoinmentsTable.endAt,
      serviceName: appoinmentsTable.serviceName,
      customerId: appoinmentsTable.customerId,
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
    .where(upcomingFor(user.id));

  const logos = await db
    .select({ logoUrl: logoInfoTable.logoUrl })
    .from(logoInfoTable)
    .where(eq(logoInfoTable.userId, user.id));

  // Removes the profile, services, hours, bookings, logo rows and conversations through ON DELETE CASCADE.
  await db.delete(UserTable).where(eq(UserTable.id, user.id));

  // Best effort: the account is already gone, so a failed email or file delete must not undo it.
  const emails = upcoming.map((b) => {
    const deletedByCustomer = b.customerId === user.id;
    return resend.emails
      .send({
        from: "onboarding@resend.dev",
        to: deletedByCustomer ? b.providerEmail : b.customerEmail,
        subject: "Your AppointMe appointment was cancelled",
        react: AppointmentAutoCancelled({
          name: deletedByCustomer ? b.providerName : b.customerName,
          businessName: b.businessName,
          serviceCategory: b.serviceCategory,
          startAt: b.startAt.toISOString(),
          endAt: b.endAt.toISOString(),
          ...(b.serviceName ? { serviceName: b.serviceName } : {}),
          ...(deletedByCustomer
            ? {
                customerName: b.customerName,
                reason: `${b.customerName} deleted their AppointMe account, so their booking with you was cancelled`,
              }
            : {
                reason: `${b.businessName} closed their AppointMe account, so your appointment was cancelled`,
              }),
        }),
      })
      .then(({ error }) => {
        if (error) console.error("Cancellation email failed after account deletion", error);
      });
  });

  const files = logos
    .map((l) => uploadedLogoKey(l.logoUrl))
    .filter((key): key is string => key !== null)
    .map((key) => s3.send(new DeleteObjectCommand({ Bucket: process.env.AWS_BUCKET_NAME!, Key: key })));

  const results = await Promise.allSettled([...emails, ...files]);
  for (const r of results) {
    if (r.status === "rejected") console.error("Cleanup after account deletion failed", r.reason);
  }

  await removeUserFromSession(await cookies());
  redirect("/");
}
