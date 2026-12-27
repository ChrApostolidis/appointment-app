"use server";

import { z } from "zod";
import { getCurrentUser } from "@/auth/currentUser";
import { db } from "@/drizzle/db";
import {
  CustomerTable,
  logoInfoTable,
  ProviderHoursTable,
  ProviderTable,
  UserTable,
} from "@/drizzle/schema";
import { and, eq, inArray, ne } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { revalidatePath } from "next/cache";
import {
  NormalizedHourRow,
  updateCustomerProfileSchema,
  updateProviderProfileSchema,
  validateAndNormalizeHours,
} from "../schema";
import { deleteUploadedLogo, uploadedLogoKey } from "@/lib/logoStorage";
import { rowsToWeeklyHours } from "../utils/helper";

export type FullProviderData = {
  name: string;
  businessName: string;
  serviceCategory: string;
  description: string | null;
  location: string;
  email: string;
  logoUrl: string | null;
  coverUrl: string | null;
  createdAt: Date;
};

export async function getFullProviderDataById(
  providerId: string
): Promise<FullProviderData | null> {
  try {
    const cover = alias(logoInfoTable, "cover");
    const provider = await db
      .select({
        name: UserTable.name,
        businessName: ProviderTable.businessName,
        serviceCategory: ProviderTable.serviceCategory,
        description: ProviderTable.description,
        location: ProviderTable.location,
        email: UserTable.email,
        logoUrl: logoInfoTable.logoUrl,
        coverUrl: cover.logoUrl,
        createdAt: ProviderTable.createdAt,
      })
      .from(ProviderTable)
      // Join the related user via providers.userId -> users.id
      .innerJoin(UserTable, eq(ProviderTable.userId, UserTable.id))
      // Join the optional logo info via providers.logoId -> logo_info.logoId
      .leftJoin(logoInfoTable, eq(ProviderTable.logoId, logoInfoTable.logoId))
      .leftJoin(cover, eq(ProviderTable.coverId, cover.logoId))
      // Filter by the current user id mapped from providers.userId
      .where(eq(ProviderTable.userId, providerId))
      .limit(1);
    return provider[0];
  } catch (error) {
    console.error("Error fetching provider by ID:", error);
    return null;
  }
}

export async function getCustomerDataById(customerId: string) {
  try {
    const customer = await db
      .select({
        name: UserTable.name,
        email: UserTable.email,
        interests: CustomerTable.interests,
        location: CustomerTable.location,
        createdAt: UserTable.createdAt,
      })
      .from(UserTable)
      .innerJoin(CustomerTable, eq(CustomerTable.userId, UserTable.id))
      .where(eq(UserTable.id, customerId))
      .limit(1);
    return customer[0];
  } catch (error) {
    console.error("Error fetching customer by ID:", error);
    return null;
  }
}

type ProfileResult = { error: string } | { success: true };

/** True when another account already uses this email. */
async function emailTaken(email: string, userId: string) {
  const other = await db
    .select({ id: UserTable.id })
    .from(UserTable)
    .where(and(eq(UserTable.email, email), ne(UserTable.id, userId)))
    .limit(1);
  return other.length > 0;
}

export async function updateCustomerProfile(unsafeData: unknown): Promise<ProfileResult> {
  const parsed = updateCustomerProfileSchema.safeParse(unsafeData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form and try again" };
  const { name, email, location } = parsed.data;

  // The user always comes from the session, never from the form.
  const user = await getCurrentUser();
  if (!user || user.role !== "user") return { error: "You must be signed in as a customer" };

  try {
    if (await emailTaken(email, user.id)) return { error: "Email already in use" };
    await db.batch([
      db.update(UserTable).set({ name, email }).where(eq(UserTable.id, user.id)),
      db.update(CustomerTable).set({ location }).where(eq(CustomerTable.userId, user.id)),
    ]);
  } catch (error) {
    console.error("Error updating customer profile:", error);
    return { error: "Could not save your profile. Try again later." };
  }

  revalidatePath("/", "layout");
  return { success: true };
}

export async function updateProviderProfile(unsafeData: unknown): Promise<ProfileResult> {
  const parsed = updateProviderProfileSchema.safeParse(unsafeData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form and try again" };
  const { name, email, location, businessName, serviceCategory, description, logo, cover } = parsed.data;

  const user = await getCurrentUser();
  if (!user || user.role !== "provider") return { error: "You must be signed in as a provider" };

  // Only accept images this app uploaded to its own bucket, under the key they were given.
  // Saving one adds its row, which fails for an image that is already in use.
  if (logo && uploadedLogoKey(logo.logoUrl) !== logo.logoId) return { error: "That logo upload is not valid" };
  if (cover && uploadedLogoKey(cover.logoUrl) !== cover.logoId) return { error: "That cover upload is not valid" };

  const added = [logo, cover].filter((image) => image != null);
  let replaced: { logoId: string; logoUrl: string }[] = [];
  try {
    if (await emailTaken(email, user.id)) return { error: "Email already in use" };

    if (logo || cover !== undefined) {
      const [current] = await db
        .select({ logoId: ProviderTable.logoId, coverId: ProviderTable.coverId })
        .from(ProviderTable)
        .where(eq(ProviderTable.userId, user.id))
        .limit(1);
      const oldIds = [logo && current?.logoId, cover !== undefined && current?.coverId].filter(
        (id): id is string => Boolean(id)
      );
      if (oldIds.length > 0) {
        replaced = await db
          .select({ logoId: logoInfoTable.logoId, logoUrl: logoInfoTable.logoUrl })
          .from(logoInfoTable)
          .where(inArray(logoInfoTable.logoId, oldIds));
      }
    }

    await db.batch([
      db.update(UserTable).set({ name, email }).where(eq(UserTable.id, user.id)),
      db
        .update(ProviderTable)
        .set({
          businessName,
          serviceCategory,
          description,
          location,
          ...(logo ? { logoId: logo.logoId } : {}),
          ...(cover !== undefined ? { coverId: cover?.logoId ?? null } : {}),
        })
        .where(eq(ProviderTable.userId, user.id)),
      ...(added.length > 0
        ? [
            db
              .insert(logoInfoTable)
              .values(added.map(({ logoId, logoUrl }) => ({ logoId, logoUrl, userId: user.id }))),
          ]
        : []),
      ...(replaced.length > 0
        ? [db.delete(logoInfoTable).where(inArray(logoInfoTable.logoId, replaced.map((r) => r.logoId)))]
        : []),
    ]);
  } catch (error) {
    console.error("Error updating provider profile:", error);
    return { error: "Could not save your profile. Try again later." };
  }

  // The new images are saved; removing the old files is cleanup and must not fail the save.
  await Promise.all(
    replaced.map((r) =>
      deleteUploadedLogo(r.logoUrl).catch((err) => console.error("Old image cleanup failed", err))
    )
  );

  revalidatePath("/", "layout");
  return { success: true };
}

export async function updateProviderWorkingHours(payload: unknown): Promise<ProfileResult> {
  let rows: NormalizedHourRow[];
  try {
    rows = validateAndNormalizeHours(payload);
  } catch (error) {
    console.error("Invalid working hours payload", error);
    // Our own errors name the day. Zod's are not meant for people.
    if (error instanceof Error && !(error instanceof z.ZodError)) return { error: error.message };
    return { error: "Check your working hours and try again" };
  }

  const user = await getCurrentUser();
  if (!user || user.role !== "provider") return { error: "You must be signed in as a provider" };

  const hoursJson = rowsToWeeklyHours(rows);
  const now = new Date();

  try {
    await db
      .insert(ProviderHoursTable)
      .values({ userId: user.id, hours: hoursJson, updatedAt: now })
      .onConflictDoUpdate({
        target: ProviderHoursTable.userId,
        set: { hours: hoursJson, updatedAt: now },
      });
  } catch (error) {
    console.error("Error updating working hours:", error);
    return { error: "Could not save your working hours. Try again later." };
  }

  return { success: true };
}

export async function getProviderWorkingHoursById(providerId: string) {
  const data = await db
    .select()
    .from(ProviderHoursTable)
    .where(eq(ProviderHoursTable.userId, providerId))
    .limit(1);

  return data[0]?.hours || null;
}

export async function getProviderClosedDates(providerId: string): Promise<string[]> {
  const data = await db
    .select({ closedDates: ProviderHoursTable.closedDates })
    .from(ProviderHoursTable)
    .where(eq(ProviderHoursTable.userId, providerId))
    .limit(1);

  return data[0]?.closedDates ?? [];
}

export async function updateProviderClosedDates(input: unknown): Promise<ProfileResult> {
  const user = await getCurrentUser();
  if (!user || user.role !== "provider") return { error: "You must be signed in as a provider" };

  // A list of calendar days, each "YYYY-MM-DD", stored as given.
  const parsed = z.array(z.iso.date()).max(366).safeParse(input);
  if (!parsed.success) return { error: "Check your closed dates and try again" };
  const dates = [...new Set(parsed.data)].sort();

  const now = new Date();

  try {
    await db
      .insert(ProviderHoursTable)
      .values({
        userId: user.id,
        hours: {},
        closedDates: dates,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: ProviderHoursTable.userId,
        set: { closedDates: dates, updatedAt: now },
      });
  } catch (error) {
    console.error("Error updating closed dates:", error);
    return { error: "Could not save your closed dates. Try again later." };
  }

  return { success: true };
}
