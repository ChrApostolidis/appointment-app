"use server";

import { db } from "@/drizzle/db";
import { servicesTable, Service } from "@/drizzle/schema";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/auth/currentUser";
import { ServiceFormSchema } from "../schema";

export async function getProviderServices(
  providerId: string,
  onlyActive?: boolean
): Promise<Service[]> {
  try {
    const conditions = onlyActive
      ? and(
          eq(servicesTable.providerId, providerId),
          eq(servicesTable.isActive, true)
        )
      : eq(servicesTable.providerId, providerId);

    return await db.select().from(servicesTable).where(conditions);
  } catch (error) {
    console.error("Error fetching provider services:", error);
    return [];
  }
}

/** The signed in provider's id. Server actions are public endpoints, so every write starts here. */
async function currentProviderId(): Promise<string | null> {
  const user = await getCurrentUser();
  return user?.role === "provider" ? user.id : null;
}

/** Only rows of this service that belong to this provider. */
const ownService = (id: string, providerId: string) =>
  and(eq(servicesTable.id, id), eq(servicesTable.providerId, providerId));

export async function createService(data: unknown): Promise<{ error?: string }> {
  const providerId = await currentProviderId();
  if (!providerId) return { error: "Only providers can add services" };

  const parsed = ServiceFormSchema.safeParse(data);
  if (!parsed.success) return { error: "Check the service details" };

  try {
    await db.insert(servicesTable).values({
      providerId,
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
    });
    revalidatePath("/providerServices");
    return {};
  } catch (error) {
    console.error("Error creating service:", error);
    return { error: "Failed to create service" };
  }
}

export async function updateService(id: string, data: unknown): Promise<{ error?: string }> {
  const providerId = await currentProviderId();
  if (!providerId) return { error: "Only providers can edit services" };

  const parsed = ServiceFormSchema.safeParse(data);
  if (!parsed.success) return { error: "Check the service details" };

  try {
    const updated = await db
      .update(servicesTable)
      .set({
        name: parsed.data.name,
        description: parsed.data.description,
        price: parsed.data.price,
      })
      .where(ownService(id, providerId))
      .returning({ id: servicesTable.id });
    if (updated.length === 0) return { error: "Service not found" };
    revalidatePath("/providerServices");
    return {};
  } catch (error) {
    console.error("Error updating service:", error);
    return { error: "Failed to update service" };
  }
}

export async function deleteService(id: string): Promise<{ error?: string }> {
  const providerId = await currentProviderId();
  if (!providerId) return { error: "Only providers can delete services" };

  try {
    const deleted = await db
      .delete(servicesTable)
      .where(ownService(id, providerId))
      .returning({ id: servicesTable.id });
    if (deleted.length === 0) return { error: "Service not found" };
    revalidatePath("/providerServices");
    return {};
  } catch (error) {
    // 23503: bookings still point at this service, so it can't be removed.
    if ((error as { cause?: { code?: string } }).cause?.code === "23503") {
      return { error: "This service has bookings. Turn it off instead to hide it." };
    }
    console.error("Error deleting service:", error);
    return { error: "Failed to delete service" };
  }
}

export async function toggleService(
  id: string,
  isActive: boolean
): Promise<{ error?: string }> {
  const providerId = await currentProviderId();
  if (!providerId) return { error: "Only providers can change services" };

  try {
    const updated = await db
      .update(servicesTable)
      .set({ isActive: isActive === true })
      .where(ownService(id, providerId))
      .returning({ id: servicesTable.id });
    if (updated.length === 0) return { error: "Service not found" };
    revalidatePath("/providerServices");
    return {};
  } catch (error) {
    console.error("Error toggling service:", error);
    return { error: "Failed to toggle service" };
  }
}
