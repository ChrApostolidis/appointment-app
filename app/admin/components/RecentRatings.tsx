"use client";

import { Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { deleteRatingAsAdmin } from "@/app/(app)/ratings/actions/ratingActions";
import type { AdminRating } from "@/app/(app)/ratings/schema";
import { Alert, RatingStars } from "@/app/components/ui/extra";
import { Modal } from "@/app/components/ui/Modal";
import { useToast } from "@/app/components/ui/Toast";
import { Button, EmptyState, Panel, PanelHeader } from "@/app/components/ui/ui";
import { formatAppDate } from "@/lib/appTime";

type RecentRatingsProps = {
  /** null when they could not be loaded. */
  ratings: AdminRating[] | null;
};

export default function RecentRatings({ ratings }: RecentRatingsProps) {
  // A copy, so the window keeps its names if the row is gone after a refresh.
  const [target, setTarget] = useState<AdminRating | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const toast = useToast();
  const sectionRef = useRef<HTMLDivElement>(null);
  const focusAfterDelete = useRef<{ deletedId: string; nextId?: string } | null>(null);

  // The button that opened the window leaves with its row, so focus needs a new home.
  useEffect(() => {
    const pending = focusAfterDelete.current;
    if (!pending || target || ratings?.some((r) => r.id === pending.deletedId)) return;
    focusAfterDelete.current = null;
    const next = sectionRef.current?.querySelector<HTMLElement>(
      `[data-rating-id="${pending.nextId}"]`
    );
    (next ?? sectionRef.current)?.focus();
  }, [ratings, target]);

  const open = (rating: AdminRating) => {
    setError(null);
    setTarget(rating);
  };

  const close = () => {
    if (!isPending) setTarget(null);
  };

  const remove = () => {
    if (!target || isPending) return;
    const index = ratings?.findIndex((r) => r.id === target.id) ?? -1;
    if (index >= 0) {
      focusAfterDelete.current = {
        deletedId: target.id,
        nextId: (ratings?.[index + 1] ?? ratings?.[index - 1])?.id,
      };
    }
    setError(null);
    startTransition(async () => {
      try {
        const result = await deleteRatingAsAdmin(target.id);
        if (result.error) {
          setError(result.error);
          // The customer may have deleted it since the page loaded.
          router.refresh();
          return;
        }
        setTarget(null);
        toast({ variant: "success", title: "Rating deleted" });
      } catch (err) {
        console.error("Could not delete the rating", err);
        setError("Could not delete the rating. Please try again.");
      }
    });
  };

  return (
    <div
      ref={sectionRef}
      tabIndex={-1}
      role="group"
      aria-label="Recent reviews"
      className="mt-6 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <Panel>
        <PanelHeader title="Recent reviews" />
        {ratings === null ? (
          <p role="alert" className="px-4 py-6 text-sm text-muted-foreground">
            Could not load reviews. Refresh the page to try again.
          </p>
        ) : ratings.length === 0 ? (
          <EmptyState
            icon={Star}
            title="No reviews yet"
            text="Ratings from customers will show up here."
          />
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[760px] table-fixed text-sm">
              <thead>
                <tr className="bg-surface-sunken text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {[
                    ["Customer", "w-[17%]"],
                    ["Provider", "w-[17%]"],
                    ["Rating", "w-28"],
                    ["Review", ""],
                    ["Date", "w-28"],
                    ["Actions", "w-24"],
                  ].map(([heading, width]) => (
                    <th
                      key={heading}
                      scope="col"
                      className={`border-b border-border px-3 py-2 font-semibold [&:not(:last-child)]:border-r ${width}`}
                    >
                      {heading === "Actions" ? <span className="sr-only">{heading}</span> : heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ratings.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-border-muted bg-surface align-top last:border-0 hover:bg-surface-hover"
                  >
                    <td className="px-3 py-3 break-words text-foreground">{r.customerName}</td>
                    <td className="px-3 py-3 break-words text-foreground">{r.businessName}</td>
                    <td className="px-3 py-3">
                      <RatingStars value={r.stars} size={14} hideValue />
                    </td>
                    <td className="px-3 py-3 break-words">
                      {r.review ? (
                        <p className="whitespace-pre-wrap text-foreground">{r.review}</p>
                      ) : (
                        <p className="text-muted-foreground italic">No written review</p>
                      )}
                      {r.reply && (
                        <div className="mt-2 rounded-md border border-border bg-surface-sunken p-2">
                          <p className="text-xs font-medium text-muted-foreground">Provider reply</p>
                          <p className="mt-1 whitespace-pre-wrap text-foreground">{r.reply}</p>
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-3 font-mono text-xs text-muted-foreground">
                      {formatAppDate(r.createdAt)}
                    </td>
                    <td className="px-3 py-2">
                      <Button
                        variant="danger"
                        size="sm"
                        data-rating-id={r.id}
                        aria-label={`Delete rating by ${r.customerName} for ${r.businessName}`}
                        onClick={() => open(r)}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Modal
        open={target !== null}
        onClose={close}
        size="sm"
        title="Delete this rating?"
        footer={
          <Button variant="danger" disabled={isPending} onClick={remove}>
            {isPending ? "Deleting..." : "Yes, delete"}
          </Button>
        }
      >
        {target && (
          <div className="flex flex-col gap-4">
            {error && (
              <div role="alert">
                <Alert variant="danger">{error}</Alert>
              </div>
            )}
            <p className="text-sm break-words text-muted-foreground">
              This permanently deletes the rating {target.customerName} gave {target.businessName}
              {target.reply !== null && ", along with the provider's reply"}. The customer can rate
              again. This can&apos;t be undone.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
