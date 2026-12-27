import { RatingStars } from "@/app/components/ui/extra";
import type { RatingSummary } from "../schema";

/** A provider's average and number of ratings. */
export default function ProviderRating({
  rating,
  spelledOut = false,
}: {
  rating: RatingSummary;
  /** "9 ratings" in words instead of "(9)". */
  spelledOut?: boolean;
}) {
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
