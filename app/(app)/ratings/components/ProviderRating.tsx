import { RatingStars } from "@/app/components/ui/extra";
import type { RatingSummary } from "../schema";

/** A provider's average and number of ratings, or "New" when there are none. */
export default function ProviderRating({
  rating,
  spelledOut = false,
}: {
  rating: RatingSummary | null;
  /** "9 ratings" in words instead of "(9)". */
  spelledOut?: boolean;
}) {
  if (!rating) {
    return (
      <span className="inline-block rounded-[5px] bg-primary-muted px-1.5 text-xs leading-5 font-medium text-primary">
        New
      </span>
    );
  }
  if (!spelledOut) return <RatingStars value={rating.average} count={rating.count} size={14} />;
  return (
    <div className="flex flex-wrap items-center gap-x-2">
      <RatingStars value={rating.average} />
      <span className="text-sm text-muted-foreground">
        {rating.count} {rating.count === 1 ? "rating" : "ratings"}
      </span>
    </div>
  );
}
