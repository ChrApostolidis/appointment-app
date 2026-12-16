import { cache } from "react";
import { eq } from "drizzle-orm";
import { db } from "@/drizzle/db";
import { logoInfoTable, ProviderTable } from "@/drizzle/schema";

// The logo a provider uploaded, or null for customers and providers without one.
export const getUserLogoUrl = cache(async (userId: string) => {
  const [row] = await db
    .select({ logoUrl: logoInfoTable.logoUrl })
    .from(ProviderTable)
    .innerJoin(logoInfoTable, eq(ProviderTable.logoId, logoInfoTable.logoId))
    .where(eq(ProviderTable.userId, userId))
    .limit(1);
  return row?.logoUrl ?? null;
});
