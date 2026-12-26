"use client";

import { Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useId, useState, useTransition } from "react";
import { deleteRating, rateProvider } from "@/app/(app)/ratings/actions/ratingActions";
import { REVIEW_MAX_LENGTH, type MyRating } from "@/app/(app)/ratings/schema";
import { Alert, Field, RatingStars } from "@/app/components/ui/extra";
import { Modal } from "@/app/components/ui/Modal";
import { StarPicker } from "@/app/components/ui/StarPicker";
import { useToast } from "@/app/components/ui/Toast";
import { Button, Textarea } from "@/app/components/ui/ui";
import { formatAppDate } from "@/lib/appTime";

/** The card button and window for the customer's one rating of this provider. */
export default function RatingControl({
  providerId,
  businessName,
  rating,
}: {
  providerId: string;
  businessName: string;
  rating: MyRating | null;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [stars, setStars] = useState(0);
  const [review, setReview] = useState("");
  const [error, setError] = useState<string | null>(null);
  // null until Delete is first pressed, false after going back from the confirmation.
  const [confirming, setConfirming] = useState<boolean | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const toast = useToast();
  const id = useId();
  const formId = `${id}-form`;
  const reviewId = `${id}-review`;
  const noteId = `${id}-note`;
  const countId = `${id}-count`;

  const locked = rating !== null && rating.reply !== null;
  const isConfirming = confirming === true && rating !== null;

  const open = () => {
    setStars(rating?.stars ?? 0);
    setReview(rating?.review ?? "");
    setError(null);
    setConfirming(null);
    setIsOpen(true);
  };

  const close = () => {
    if (!isPending) setIsOpen(false);
  };

  const write = (
    action: () => Promise<{ error?: string }>,
    done: string,
    failed: string
  ) => {
    if (isPending) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.error) {
          setError(result.error);
          setConfirming(null);
          // The rating may have changed since the page loaded, for example by a reply.
          router.refresh();
          return;
        }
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
    if (stars === 0) return;
    write(
      () => rateProvider(providerId, stars, review),
      "Rating saved",
      "Could not save your rating"
    );
  };

  const remove = () =>
    write(() => deleteRating(providerId), "Rating deleted", "Could not delete your rating");

  const confirmStep = (show: boolean) => {
    setError(null);
    setConfirming(show);
  };

  const deleteButton = (
    <Button
      key="delete"
      variant="danger"
      className="mr-auto"
      autoFocus={confirming === false}
      disabled={isPending}
      onClick={() => confirmStep(true)}
    >
      Delete
    </Button>
  );

  const title = isConfirming
    ? "Delete your rating?"
    : locked
      ? "Your rating"
      : rating
        ? "Edit your rating"
        : "Rate this provider";

  return (
    <>
      <Button size="sm" icon={Star} onClick={open}>
        {locked ? "Your rating" : rating ? "Edit rating" : "Rate"}
      </Button>

      <Modal
        open={isOpen}
        onClose={close}
        size="sm"
        title={title}
        description={businessName}
        footer={
          isConfirming ? (
            <>
              <Button key="back" autoFocus disabled={isPending} onClick={() => confirmStep(false)}>
                Back
              </Button>
              <Button key="confirm" variant="danger" disabled={isPending} onClick={remove}>
                {isPending ? "Deleting..." : "Yes, delete"}
              </Button>
            </>
          ) : locked ? (
            deleteButton
          ) : (
            <>
              {rating && deleteButton}
              <Button
                key="save"
                variant="primary"
                type="submit"
                form={formId}
                disabled={stars === 0 || isPending}
              >
                {isPending ? "Saving..." : "Save"}
              </Button>
            </>
          )
        }
      >
        <div className="flex flex-col gap-4">
          {error && (
            <div role="alert">
              <Alert variant="danger">{error}</Alert>
            </div>
          )}

          {isConfirming ? (
            <p className="text-sm text-muted-foreground">
              {rating.reply !== null
                ? `This removes your stars, your review and the reply from ${businessName}.`
                : "This removes your stars and your review."}{" "}
              This can&apos;t be undone.
            </p>
          ) : locked ? (
            <>
              <div>
                <RatingStars value={rating.stars} size={20} hideValue />
              </div>
              {rating.review && (
                <p className="text-sm break-words whitespace-pre-wrap text-foreground">
                  {rating.review}
                </p>
              )}
              <div className="rounded-md border border-border bg-surface-sunken p-3">
                <p className="text-xs font-medium text-muted-foreground">
                  Reply from {businessName}
                  {rating.repliedAt && `, ${formatAppDate(rating.repliedAt)}`}
                </p>
                <p className="mt-1 text-sm break-words whitespace-pre-wrap text-foreground">
                  {rating.reply}
                </p>
              </div>
            </>
          ) : (
            <form id={formId} onSubmit={save} className="flex flex-col gap-4">
              <StarPicker label="Stars" value={stars} onChange={setStars} autoFocus />
              <div>
                <Field label="Review (optional)" htmlFor={reviewId}>
                  <Textarea
                    id={reviewId}
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    maxLength={REVIEW_MAX_LENGTH}
                    aria-describedby={`${countId} ${noteId}`}
                  />
                </Field>
                <p id={countId} className="mt-1 text-right text-xs text-muted-foreground">
                  {review.length}/{REVIEW_MAX_LENGTH}
                </p>
              </div>
              <p id={noteId} className="text-xs text-muted-foreground">
                Your name, rating and review are visible to anyone signed in.
              </p>
            </form>
          )}
        </div>
      </Modal>
    </>
  );
}
