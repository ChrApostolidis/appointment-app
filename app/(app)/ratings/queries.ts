// Server only. Not "use server", so none of these can be called from the browser.
import { getCurrentUser } from "@/auth/currentUser";
import { db } from "@/drizzle/db";
import { ProviderTable, ratingsTable, UserTable } from "@/drizzle/schema";
import { and, avg, count, desc, eq, inArray, isNotNull, sql } from "drizzle-orm";
import {
  IdSchema,
  ReviewCursorSchema,
  REVIEWS_PAGE_SIZE,
  type AdminRating,
  type MyRating,
  type RatingSummary,
  type ReviewsPage,
} from "./schema";

const ADMIN_DEFAULT_LIMIT = 20;
const ADMIN_MAX_LIMIT = 100;

/** Keyed by provider id. A provider with no ratings has no entry. */
export async function getRatingSummaries(
  providerIds: string[]
): Promise<Record<string, RatingSummary>> {
  const ids = providerIds.filter((id) => IdSchema.safeParse(id).success);
  if (ids.length === 0) return {};

  const rows = await db
    .select({
      providerId: ratingsTable.providerId,
      average: avg(ratingsTable.stars).mapWith(Number),
      count: count(),
    })
    .from(ratingsTable)
    .where(inArray(ratingsTable.providerId, ids))
    .groupBy(ratingsTable.providerId);

  return Object.fromEntries(
    rows.map(({ providerId, average, count }) => [
      providerId,
      { average: average ?? 0, count },
    ])
  );
}

/** Written reviews, newest first. The caller checks who is asking. */
export async function getReviewsPage(
  providerId: string,
  cursor?: string | null
): Promise<ReviewsPage> {
  if (!IdSchema.safeParse(providerId).success) return { items: [], nextCursor: null };
  const after = cursor ? ReviewCursorSchema.parse(cursor) : null;

  const rows = await db
    .select({
      id: ratingsTable.id,
      customerName: UserTable.name,
      stars: ratingsTable.stars,
      review: sql<string>`${ratingsTable.review}`,
      reply: ratingsTable.reply,
      repliedAt: ratingsTable.repliedAt,
      createdAt: ratingsTable.createdAt,
      // As text, because a Date would drop the microseconds and repeat or skip rows.
      cursorTime: sql<string>`to_char(${ratingsTable.createdAt} at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`,
    })
    .from(ratingsTable)
    .innerJoin(UserTable, eq(ratingsTable.customerId, UserTable.id))
    .where(
      and(
        eq(ratingsTable.providerId, providerId),
        isNotNull(ratingsTable.review),
        after
          ? sql`(${ratingsTable.createdAt}, ${ratingsTable.id}) < (${after.createdAt}::timestamptz, ${after.id}::uuid)`
          : undefined
      )
    )
    .orderBy(desc(ratingsTable.createdAt), desc(ratingsTable.id))
    .limit(REVIEWS_PAGE_SIZE + 1);

  const page = rows.slice(0, REVIEWS_PAGE_SIZE);
  const last = page[page.length - 1];

  return {
    items: page.map((row) => ({
      id: row.id,
      customerName: row.customerName,
      stars: row.stars,
      review: row.review,
      reply: row.reply,
      repliedAt: row.repliedAt,
      createdAt: row.createdAt,
    })),
    nextCursor: rows.length > REVIEWS_PAGE_SIZE ? `${last.cursorTime}|${last.id}` : null,
  };
}

/** The signed in customer's own ratings, keyed by provider id. */
export async function getMyRatings(): Promise<Record<string, MyRating>> {
  const user = await getCurrentUser();
  if (!user) return {};

  const rows = await db
    .select({
      providerId: ratingsTable.providerId,
      id: ratingsTable.id,
      stars: ratingsTable.stars,
      review: ratingsTable.review,
      reply: ratingsTable.reply,
      repliedAt: ratingsTable.repliedAt,
      createdAt: ratingsTable.createdAt,
    })
    .from(ratingsTable)
    .where(eq(ratingsTable.customerId, user.id));

  return Object.fromEntries(rows.map(({ providerId, ...rating }) => [providerId, rating]));
}

/** Recent ratings of any kind, for admins. */
export async function getRatingsForAdmin(limit = ADMIN_DEFAULT_LIMIT): Promise<AdminRating[]> {
  const user = await getCurrentUser({ withFullUser: true });
  if (user?.role !== "admin") throw new Error("Not allowed");

  const safeLimit = Number.isInteger(limit)
    ? Math.min(Math.max(limit, 1), ADMIN_MAX_LIMIT)
    : ADMIN_DEFAULT_LIMIT;

  return db
    .select({
      id: ratingsTable.id,
      customerName: UserTable.name,
      businessName: ProviderTable.businessName,
      stars: ratingsTable.stars,
      review: ratingsTable.review,
      reply: ratingsTable.reply,
      createdAt: ratingsTable.createdAt,
    })
    .from(ratingsTable)
    .innerJoin(UserTable, eq(ratingsTable.customerId, UserTable.id))
    .innerJoin(ProviderTable, eq(ratingsTable.providerId, ProviderTable.userId))
    .orderBy(desc(ratingsTable.createdAt), desc(ratingsTable.id))
    .limit(safeLimit);
}
