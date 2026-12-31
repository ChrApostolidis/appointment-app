"use server";

import { getCurrentUser } from "@/auth/currentUser";
import { db } from "@/drizzle/db";
import {
  appoinmentsTable,
  ProviderTable,
  ratingsTable,
  type UserRole,
} from "@/drizzle/schema";
import { and, eq, isNotNull, isNull, lte, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { notifyOnce } from "@/lib/notifications";
import { getReviewsPage } from "../queries";
import { IdSchema, RatingSchema, ReplySchema, type ReviewsPage } from "../schema";

/** The signed in user, if the database says they have this role. */
async function currentUserWithRole(role: UserRole) {
  const user = await getCurrentUser({ withFullUser: true });
  return user?.role === role ? user : null;
}

async function currentIdWithRole(role: UserRole): Promise<string | null> {
  return (await currentUserWithRole(role))?.id ?? null;
}

function revalidateRatingPages() {
  revalidatePath("/myAppointments");
  revalidatePath("/book");
  revalidatePath("/(app)/book/[id]", "page");
  revalidatePath("/dashboard");
  revalidatePath("/admin");
}

async function hasFinishedAppointment(customerId: string, providerId: string) {
  const [finished] = await db
    .select({ id: appoinmentsTable.id })
    .from(appoinmentsTable)
    .where(
      and(
        eq(appoinmentsTable.customerId, customerId),
        eq(appoinmentsTable.providerId, providerId),
        or(
          eq(appoinmentsTable.status, "Completed"),
          and(
            eq(appoinmentsTable.status, "Upcoming"),
            lte(appoinmentsTable.endAt, new Date())
          )
        )
      )
    )
    .limit(1);
  return finished !== undefined;
}

/** Adds the customer's rating of this provider, or replaces it. An empty review removes the text. */
export async function rateProvider(
  providerId: string,
  stars: number,
  review?: string | null
): Promise<{ error?: string }> {
  try {
    const customer = await currentUserWithRole("user");
    if (!customer) return { error: "Only customers can rate providers" };
    const customerId = customer.id;

    const parsed = RatingSchema.safeParse({ providerId, stars, review });
    if (!parsed.success) return { error: "Check your rating and review" };
    const rating = parsed.data;

    if (!(await hasFinishedAppointment(customerId, rating.providerId))) {
      return { error: "You can rate a provider after you finish an appointment with them" };
    }

    const [before] = await db
      .select({ review: ratingsTable.review })
      .from(ratingsTable)
      .where(
        and(
          eq(ratingsTable.providerId, rating.providerId),
          eq(ratingsTable.customerId, customerId)
        )
      )
      .limit(1);

    const saved = await db
      .insert(ratingsTable)
      .values({ ...rating, customerId })
      .onConflictDoUpdate({
        target: [ratingsTable.providerId, ratingsTable.customerId],
        set: { stars: rating.stars, review: rating.review, updatedAt: new Date() },
        // Part of the write itself, so a reply sent at the same moment still locks the review.
        setWhere: isNull(ratingsTable.reply),
      })
      .returning({ id: ratingsTable.id });
    if (saved.length === 0) {
      return { error: "The provider has replied, so this review can't be edited" };
    }
    revalidateRatingPages();
    // Only a new written review: stars alone and edits stay quiet.
    if (rating.review && !before?.review) {
      await notifyOnce({
        userId: rating.providerId,
        type: "review_new",
        actorId: customerId,
        actorName: customer.name,
        stars: rating.stars,
      });
    }
    return {};
  } catch (error) {
    console.error("Error saving rating:", error);
    return { error: "Failed to save your rating" };
  }
}

export async function deleteRating(providerId: string): Promise<{ error?: string }> {
  try {
    const customerId = await currentIdWithRole("user");
    if (!customerId) return { error: "Only customers can delete their rating" };

    const parsed = IdSchema.safeParse(providerId);
    if (!parsed.success) return { error: "Rating not found" };

    const deleted = await db
      .delete(ratingsTable)
      .where(
        and(
          eq(ratingsTable.providerId, parsed.data),
          eq(ratingsTable.customerId, customerId)
        )
      )
      .returning({ id: ratingsTable.id });
    if (deleted.length === 0) return { error: "Rating not found" };
    revalidateRatingPages();
    return {};
  } catch (error) {
    console.error("Error deleting rating:", error);
    return { error: "Failed to delete your rating" };
  }
}

/** Only this rating, only if this provider was rated, and only if it has text. */
const ownWrittenReview = (ratingId: string, providerId: string) =>
  and(
    eq(ratingsTable.id, ratingId),
    eq(ratingsTable.providerId, providerId),
    isNotNull(ratingsTable.review)
  );

/** Adds the provider's reply, or replaces the one already there. */
export async function replyToRating(
  ratingId: string,
  reply: string
): Promise<{ error?: string }> {
  try {
    const providerId = await currentIdWithRole("provider");
    if (!providerId) return { error: "Only providers can reply to reviews" };

    const parsed = ReplySchema.safeParse({ ratingId, reply });
    if (!parsed.success) return { error: "Check your reply" };

    const [before] = await db
      .select({
        reply: ratingsTable.reply,
        customerId: ratingsTable.customerId,
        businessName: ProviderTable.businessName,
      })
      .from(ratingsTable)
      .innerJoin(ProviderTable, eq(ratingsTable.providerId, ProviderTable.userId))
      .where(ownWrittenReview(parsed.data.ratingId, providerId))
      .limit(1);

    const updated = await db
      .update(ratingsTable)
      .set({ reply: parsed.data.reply, repliedAt: new Date() })
      .where(ownWrittenReview(parsed.data.ratingId, providerId))
      .returning({ id: ratingsTable.id });
    if (updated.length === 0) return { error: "Review not found" };
    revalidateRatingPages();
    // Only a new reply: edits stay quiet.
    if (before && !before.reply) {
      await notifyOnce({
        userId: before.customerId,
        type: "review_reply",
        actorId: providerId,
        actorName: before.businessName,
      });
    }
    return {};
  } catch (error) {
    console.error("Error saving reply:", error);
    return { error: "Failed to save your reply" };
  }
}

export async function deleteReply(ratingId: string): Promise<{ error?: string }> {
  try {
    const providerId = await currentIdWithRole("provider");
    if (!providerId) return { error: "Only providers can delete replies" };

    const parsed = IdSchema.safeParse(ratingId);
    if (!parsed.success) return { error: "Review not found" };

    const updated = await db
      .update(ratingsTable)
      .set({ reply: null, repliedAt: null })
      .where(ownWrittenReview(parsed.data, providerId))
      .returning({ id: ratingsTable.id });
    if (updated.length === 0) return { error: "Review not found" };
    revalidateRatingPages();
    return {};
  } catch (error) {
    console.error("Error deleting reply:", error);
    return { error: "Failed to delete your reply" };
  }
}

export async function deleteRatingAsAdmin(ratingId: string): Promise<{ error?: string }> {
  try {
    if (!(await currentIdWithRole("admin"))) return { error: "Only admins can delete ratings" };

    const parsed = IdSchema.safeParse(ratingId);
    if (!parsed.success) return { error: "Rating not found" };

    const deleted = await db
      .delete(ratingsTable)
      .where(eq(ratingsTable.id, parsed.data))
      .returning({ id: ratingsTable.id });
    if (deleted.length === 0) return { error: "Rating not found" };
    revalidateRatingPages();
    return {};
  } catch (error) {
    console.error("Error deleting rating as admin:", error);
    return { error: "Failed to delete the rating" };
  }
}

/** A provider's written reviews, for anyone signed in. */
export async function getProviderReviews(
  providerId: string,
  cursor?: string | null
): Promise<ReviewsPage> {
  try {
    if (await getCurrentUser({ withFullUser: true })) {
      return await getReviewsPage(providerId, cursor);
    }
  } catch (error) {
    console.error("Error loading reviews:", error);
    throw new Error("Could not load reviews");
  }
  throw new Error("Not allowed");
}

/** The signed in provider's own written reviews. */
export async function getOwnReviews(cursor?: string | null): Promise<ReviewsPage> {
  try {
    const providerId = await currentIdWithRole("provider");
    if (providerId) return await getReviewsPage(providerId, cursor);
  } catch (error) {
    console.error("Error loading own reviews:", error);
    throw new Error("Could not load reviews");
  }
  throw new Error("Not allowed");
}
