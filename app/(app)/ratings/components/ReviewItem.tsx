import type { ReactNode } from "react";
import { RatingStars } from "@/app/components/ui/extra";
import { formatAppDate } from "@/lib/appTime";
import type { Review } from "../schema";

/** One written review with the provider's reply. `children` are actions shown under it. */
export default function ReviewItem({
  review,
  businessName,
  children,
}: {
  review: Review;
  businessName: string;
  children?: ReactNode;
}) {
  return (
    <article className="min-w-0 wrap-anywhere">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 className="min-w-0 text-sm font-medium text-foreground">{review.customerName}</h3>
        <time dateTime={review.createdAt.toISOString()} className="text-xs text-muted-foreground">
          {formatAppDate(review.createdAt)}
        </time>
      </div>
      <RatingStars value={review.stars} size={14} hideValue />
      <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-foreground">{review.review}</p>
      {review.reply && (
        <div className="mt-3 ml-3 rounded-r-md border-l-2 border-primary bg-surface-sunken px-3 py-2">
          <p className="text-xs font-medium text-muted-foreground">Reply from {businessName}</p>
          <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-foreground">{review.reply}</p>
        </div>
      )}
      {children && <div className="mt-3">{children}</div>}
    </article>
  );
}
