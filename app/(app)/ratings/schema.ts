import { z } from "zod";

export const MIN_STARS = 1;
export const MAX_STARS = 5;
export const REVIEW_MAX_LENGTH = 500;
export const REPLY_MAX_LENGTH = 500;
export const REVIEWS_PAGE_SIZE = 5;

export const IdSchema = z.uuid();

export const RatingSchema = z.object({
  providerId: IdSchema,
  stars: z.number().int().min(MIN_STARS).max(MAX_STARS),
  review: z
    .string()
    .trim()
    .max(REVIEW_MAX_LENGTH)
    .nullish()
    .transform((text) => text || null),
});

export const ReplySchema = z.object({
  ratingId: IdSchema,
  reply: z.string().trim().min(1).max(REPLY_MAX_LENGTH),
});

/** "createdAt|id" of the last review on a page. */
export const ReviewCursorSchema = z
  .string()
  .transform((cursor) => {
    const [createdAt, id] = cursor.split("|");
    return { createdAt, id };
  })
  .pipe(z.object({ createdAt: z.iso.datetime(), id: IdSchema }));

export type RatingSummary = { average: number; count: number };

export type Review = {
  id: string;
  customerName: string;
  stars: number;
  review: string;
  reply: string | null;
  repliedAt: Date | null;
  createdAt: Date;
};

export type ReviewsPage = { items: Review[]; nextCursor: string | null };

export type MyRating = {
  id: string;
  stars: number;
  review: string | null;
  reply: string | null;
  repliedAt: Date | null;
  createdAt: Date;
};

export type AdminRating = {
  id: string;
  customerName: string;
  businessName: string;
  stars: number;
  review: string | null;
  reply: string | null;
  createdAt: Date;
};
