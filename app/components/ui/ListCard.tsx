import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Skeleton } from "./extra";

const mediaClass =
  "relative mt-4 ml-4 h-20 w-20 shrink-0 overflow-hidden rounded-md bg-surface-sunken sm:m-0 sm:h-auto sm:w-[120px] sm:rounded-r-none sm:rounded-l-[5px]";

/**
 * A card in a list: full height image on the left, details, then something top right and buttons
 * bottom right, so cards with and without them have the same height. On phones the image is a small
 * square, `corner` sits beside it and the buttons fill the width.
 */
export function ListCard({
  media,
  mediaLink,
  corner,
  actions,
  className,
  children,
}: {
  media: ReactNode;
  mediaLink?: { href: string; label: string };
  corner?: ReactNode;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("relative flex flex-col rounded-md border border-border bg-surface sm:flex-row", className)}>
      {mediaLink ? (
        <Link
          href={mediaLink.href}
          aria-label={mediaLink.label}
          className={cn(mediaClass, "transition-opacity hover:opacity-80")}
        >
          {media}
        </Link>
      ) : (
        <div className={mediaClass}>{media}</div>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">{children}</div>
        {/* No box of its own on phones, so a card without buttons has no empty gap */}
        <div className="contents sm:flex sm:shrink-0 sm:flex-col sm:items-end sm:self-stretch">
          {corner && <div className="absolute top-4 right-4 sm:static">{corner}</div>}
          {actions && <div className="flex gap-2 *:flex-1 sm:mt-auto sm:*:flex-none">{actions}</div>}
        </div>
      </div>
    </div>
  );
}

/** Skeleton cards with the same layout and height as a ListCard. */
export function ListCardSkeletons({ count, label = "Loading..." }: { count: number; label?: ReactNode }) {
  return (
    <div className="min-w-0 flex-1 space-y-3" role="status" aria-busy="true">
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, i) => (
        <ListCard
          key={i}
          media={<Skeleton className="h-full w-full rounded-none" />}
          corner={<Skeleton className="mt-1 h-3 w-28" />}
          actions={<Skeleton className="h-8 sm:w-16" />}
        >
          <div className="flex flex-col">
            <Skeleton className="my-1 h-4 w-40" />
            <Skeleton className="my-1 h-3 w-28" />
            <Skeleton className="mt-2 mb-1 h-3 w-full max-w-96" />
            <div className="mt-2.5 mb-0.5 flex flex-col gap-2 sm:flex-row sm:gap-4">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-3 w-44" />
            </div>
          </div>
        </ListCard>
      ))}
    </div>
  );
}
