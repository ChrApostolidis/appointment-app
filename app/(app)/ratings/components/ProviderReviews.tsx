"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Panel, PanelHeader } from "@/app/components/ui/ui";
import { getProviderReviews } from "../actions/ratingActions";
import type { RatingSummary, Review, ReviewsPage } from "../schema";
import ReviewItem from "./ReviewItem";

/** The written reviews on a provider's page, a few at a time. */
export default function ProviderReviews({
  providerId,
  businessName,
  rating,
  firstPage,
}: {
  providerId: string;
  businessName: string;
  /** null when nobody has rated them, left out when ratings weren't read. */
  rating?: RatingSummary | null;
  /** null when the reviews couldn't be read. */
  firstPage: ReviewsPage | null;
}) {
  // By content, not identity: the page can be sent again unchanged (after any server action),
  // and that must not collapse the list.
  const version = JSON.stringify([providerId, rating, firstPage]);
  const [more, setMore] = useState<{ version: string; items: Review[]; nextCursor: string | null } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const loadingRef = useRef(false);
  const focusIndexRef = useRef<number | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const loaded = more?.version === version ? more : null;
  const first = firstPage?.items ?? [];
  const shown = new Set(first.map((r) => r.id));
  const items = [...first, ...(loaded?.items.filter((r) => !shown.has(r.id)) ?? [])];
  const nextCursor = loaded ? loaded.nextCursor : (firstPage?.nextCursor ?? null);

  // The button goes away with the last page, so focus moves to the first review it added.
  useEffect(() => {
    const index = focusIndexRef.current;
    const rows = listRef.current?.children;
    if (index === null || !rows) return;
    focusIndexRef.current = null;
    (rows[Math.min(index, rows.length - 1)] as HTMLElement | undefined)?.focus();
  }, [more]);

  const showMore = async () => {
    if (!nextCursor || loadingRef.current) return;
    loadingRef.current = true;
    setIsLoading(true);
    setFailed(false);
    try {
      const page = await getProviderReviews(providerId, nextCursor);
      if (!page.nextCursor && document.activeElement === buttonRef.current) focusIndexRef.current = items.length;
      setMore((previous) => {
        const earlier = previous?.version === version ? previous.items : [];
        const seen = new Set(earlier.map((r) => r.id));
        return {
          version,
          items: [...earlier, ...page.items.filter((r) => !seen.has(r.id))],
          nextCursor: page.nextCursor,
        };
      });
    } catch {
      setFailed(true);
    }
    loadingRef.current = false;
    setIsLoading(false);
  };

  return (
    <Panel>
      <PanelHeader title="Reviews" />
      {items.length === 0 ? (
        <p className="px-4 py-4 text-sm text-muted-foreground">
          {!firstPage
            ? "Reviews could not be loaded."
            : rating === null
              ? "There are no reviews yet."
              : "No written reviews yet"}
        </p>
      ) : (
        <ul ref={listRef} className="divide-y divide-border-muted">
          {items.map((review) => (
            <li key={review.id} tabIndex={-1} className="px-4 py-4">
              <ReviewItem review={review} businessName={businessName} />
            </li>
          ))}
        </ul>
      )}
      {nextCursor && (
        <div className="border-t border-border-muted px-4 py-3">
          {failed && (
            <p role="alert" className="mb-2 text-sm text-danger">
              Could not load more reviews. Please try again.
            </p>
          )}
          {/* aria-disabled, not disabled: a disabled button drops keyboard focus. */}
          <Button ref={buttonRef} size="sm" onClick={showMore} aria-disabled={isLoading} aria-busy={isLoading}>
            {isLoading ? "Loading…" : "Show more"}
          </Button>
        </div>
      )}
    </Panel>
  );
}
