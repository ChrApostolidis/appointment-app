"use client";

import { type ReactNode, type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Button, Panel, PanelHeader } from "@/app/components/ui/ui";
import { getProviderReviews } from "../actions/ratingActions";
import type { RatingSummary, Review, ReviewsPage } from "../schema";
import ReviewItem from "./ReviewItem";

/** Brings the pages loaded here up to date after a write. `change` shows at once, before the re-read. */
export type RefreshReviews = (change?: Pick<Review, "id" | "reply" | "repliedAt">) => Promise<void>;

/** A provider's written reviews, a few at a time. */
export default function ProviderReviews({
  providerId,
  businessName,
  rating,
  firstPage,
  headerAction,
  loadPage = (cursor) => getProviderReviews(providerId, cursor),
  renderActions,
  refreshRef,
}: {
  providerId: string;
  businessName: string;
  /** null when nobody has rated them, left out when ratings weren't read. */
  rating?: RatingSummary | null;
  /** null when the reviews couldn't be read. */
  firstPage: ReviewsPage | null;
  headerAction?: ReactNode;
  /** How to read a page of reviews, if not as a visitor to the provider's page. */
  loadPage?: (cursor: string | null) => Promise<ReviewsPage>;
  /** Buttons under each review. Giving this keeps the loaded pages when the first page changes. */
  renderActions?: (review: Review) => ReactNode;
  /** For the owner of those buttons to call after a write. */
  refreshRef?: Ref<RefreshReviews>;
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

  const isCurrent = (pages: typeof more) => pages !== null && (renderActions !== undefined || pages.version === version);
  const loaded = isCurrent(more) ? more : null;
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
      const page = await loadPage(nextCursor);
      if (!page.nextCursor && document.activeElement === buttonRef.current) focusIndexRef.current = items.length;
      setMore((previous) => {
        const earlier = previous && isCurrent(previous) ? previous.items : [];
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

  useImperativeHandle(refreshRef, () => async (change) => {
    // The first page arrives with the page itself. Only the pages loaded here go stale.
    if (!more) return;
    if (change) {
      setMore(
        (previous) =>
          previous && { ...previous, items: previous.items.map((r) => (r.id === change.id ? { ...r, ...change } : r)) }
      );
    }
    try {
      const fresh: Review[] = [];
      let cursor: string | null = null;
      do {
        const page: ReviewsPage = await loadPage(cursor);
        fresh.push(...page.items);
        cursor = page.nextCursor;
      } while (cursor && fresh.length < items.length);
      setMore({ version, items: fresh, nextCursor: cursor });
    } catch (error) {
      console.error("Could not refresh reviews:", error);
    }
  });

  return (
    <Panel>
      <PanelHeader title="Reviews" action={headerAction} />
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
              <ReviewItem review={review} businessName={businessName}>
                {renderActions?.(review)}
              </ReviewItem>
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
