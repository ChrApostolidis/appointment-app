"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useId, useRef, useState, useTransition } from "react";
import ProviderRating from "@/app/(app)/ratings/components/ProviderRating";
import ProviderReviews, { type RefreshReviews } from "@/app/(app)/ratings/components/ProviderReviews";
import { deleteReply, getOwnReviews, replyToRating } from "@/app/(app)/ratings/actions/ratingActions";
import { REPLY_MAX_LENGTH, type RatingSummary, type Review, type ReviewsPage } from "@/app/(app)/ratings/schema";
import { Alert, Field, RatingStars } from "@/app/components/ui/extra";
import { Modal } from "@/app/components/ui/Modal";
import { useToast } from "@/app/components/ui/Toast";
import { Button, Textarea } from "@/app/components/ui/ui";

type Target = { review: Review; mode: "write" | "delete" };

/** The provider's own reviews on the dashboard, with the window for adding, editing and deleting replies. */
export default function ReviewReplies({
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
  const [isOpen, setIsOpen] = useState(false);
  // Kept after closing, so the window has its content while it animates away.
  const [target, setTarget] = useState<Target | null>(null);
  const [reply, setReply] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const toast = useToast();
  const id = useId();
  const formId = `${id}-form`;
  const replyId = `${id}-reply`;
  const noteId = `${id}-note`;
  const countId = `${id}-count`;
  const refreshRef = useRef<RefreshReviews>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const writeButtonRef = useRef<HTMLElement | null>(null);
  const focusWriteButtonRef = useRef(false);

  // Runs after the window has given focus back to its opener, which may be gone or about to go.
  useEffect(() => {
    if (isOpen || !target) return;
    const button = writeButtonRef.current;
    if (focusWriteButtonRef.current && button?.isConnected) button.focus();
    else if (document.activeElement === document.body) sectionRef.current?.focus();
    focusWriteButtonRef.current = false;
  }, [isOpen, target]);

  const open = (next: Target, opener: HTMLElement) => {
    // Not every browser focuses a clicked button, and the window returns focus to what had it.
    opener.focus();
    writeButtonRef.current = opener.parentElement?.querySelector("button") ?? opener;
    setTarget(next);
    setReply(next.review.reply ?? "");
    setError(null);
    setIsOpen(true);
  };

  const close = () => {
    if (!isPending) setIsOpen(false);
  };

  const write = (
    action: () => Promise<{ error?: string }>,
    change: Parameters<RefreshReviews>[0],
    done: string,
    failed: string
  ) => {
    if (isPending || !target) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.error) {
          setError(result.error);
          // The customer may have changed or deleted the review since it was loaded.
          router.refresh();
          await refreshRef.current?.();
          return;
        }
        await refreshRef.current?.(change);
        focusWriteButtonRef.current = target.mode === "delete";
        setIsOpen(false);
        toast({ variant: "success", title: done });
      } catch (err) {
        console.error(failed, err);
        setError(`${failed}. Please try again.`);
      }
    });
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    const text = reply.trim();
    if (!target || !text) return;
    const reviewId = target.review.id;
    write(
      () => replyToRating(reviewId, text),
      { id: reviewId, reply: text, repliedAt: new Date() },
      "Reply saved",
      "Could not save your reply"
    );
  };

  const remove = () => {
    if (!target) return;
    const reviewId = target.review.id;
    write(
      () => deleteReply(reviewId),
      { id: reviewId, reply: null, repliedAt: null },
      "Reply deleted",
      "Could not delete your reply"
    );
  };

  const isDeleting = target?.mode === "delete";

  return (
    <div ref={sectionRef} tabIndex={-1} className="mt-6">
      <ProviderReviews
        providerId={providerId}
        businessName={businessName}
        rating={rating}
        firstPage={firstPage}
        headerAction={rating && <ProviderRating rating={rating} spelledOut />}
        loadPage={getOwnReviews}
        refreshRef={refreshRef}
        renderActions={(review) => (
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              aria-label={review.reply ? `Edit reply to ${review.customerName}` : `Reply to ${review.customerName}`}
              onClick={(e) => open({ review, mode: "write" }, e.currentTarget)}
            >
              {review.reply ? "Edit reply" : "Reply"}
            </Button>
            {review.reply && (
              <Button
                size="sm"
                variant="transparent"
                aria-label={`Delete reply to ${review.customerName}`}
                onClick={(e) => open({ review, mode: "delete" }, e.currentTarget)}
              >
                Delete reply
              </Button>
            )}
          </div>
        )}
      />

      <Modal
        open={isOpen}
        onClose={close}
        size="sm"
        title={isDeleting ? "Delete your reply?" : target?.review.reply ? "Edit your reply" : "Reply to review"}
        description={target?.review.customerName}
        footer={
          isDeleting ? (
            <Button key="delete" variant="danger" disabled={isPending} onClick={remove}>
              {isPending ? "Deleting..." : "Yes, delete"}
            </Button>
          ) : (
            <Button key="save" variant="primary" type="submit" form={formId} disabled={!reply.trim() || isPending}>
              {isPending ? "Saving..." : "Save"}
            </Button>
          )
        }
      >
        <div className="flex flex-col gap-4">
          {error && (
            <div role="alert">
              <Alert variant="danger">{error}</Alert>
            </div>
          )}

          {isDeleting ? (
            <p className="text-sm text-muted-foreground">
              This removes your reply and lets the customer edit their review again. This can&apos;t be undone.
            </p>
          ) : (
            target && (
              <form id={formId} onSubmit={save} className="flex flex-col gap-4">
                <div>
                  <RatingStars value={target.review.stars} size={14} hideValue />
                  <p className="mt-1 text-sm break-words whitespace-pre-wrap text-foreground">{target.review.review}</p>
                </div>
                <div>
                  <Field label="Your reply" htmlFor={replyId}>
                    <Textarea
                      id={replyId}
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      maxLength={REPLY_MAX_LENGTH}
                      aria-describedby={`${countId} ${noteId}`}
                    />
                  </Field>
                  <p id={countId} className="mt-1 text-right text-xs text-muted-foreground">
                    {reply.length}/{REPLY_MAX_LENGTH}
                  </p>
                </div>
                <p id={noteId} className="text-xs text-muted-foreground">
                  Your reply is public. The customer can&apos;t edit their review while it&apos;s there.
                </p>
              </form>
            )
          )}
        </div>
      </Modal>
    </div>
  );
}
