"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLinkStatus } from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Fragment, ReactNode, Suspense } from "react";
import { Spinner } from "./extra";
import { Dropdown } from "./Menu";
import { Button, ButtonLink, ButtonProps, cx } from "./ui";

/* ------------------------------------------------------------------ */
/* N5 Pagination: "1–10 of 48", optional per-page Dropdown, then a      */
/* joined group of prev / page numbers / next. Every page is a Link     */
/* that keeps the other search params. Brings its own Suspense.        */
/* ------------------------------------------------------------------ */

const MAX_VISIBLE = 5;

/** Page numbers to show, with "gap" where pages are skipped: 1 … 4 5 6 … 12 */
function pageItems(page: number, total: number): (number | "gap-start" | "gap-end")[] {
  if (total <= MAX_VISIBLE) return Array.from({ length: total }, (_, i) => i + 1);
  const items: (number | "gap-start" | "gap-end")[] = [1];
  if (page > 3) items.push("gap-start");
  for (let i = Math.max(2, page - 1); i <= Math.min(total - 1, page + 1); i++) items.push(i);
  if (page < total - 2) items.push("gap-end");
  items.push(total);
  return items;
}

/** Shows a spinner in place of the number while that page is loading. */
function PageLabel({ children }: { children: ReactNode }) {
  const { pending } = useLinkStatus();
  return pending ? <Spinner size={12} /> : <>{children}</>;
}

export type PaginationProps = {
  /** Current page, 1-based. */
  page: number;
  pageSize: number;
  totalCount: number;
  /** Search param that holds the page number. */
  pageSearchParam?: string;
  /** Adds a "Per page" Dropdown; picking a size goes back to page 1. */
  pageSizeOptions?: number[];
  /** Search param that holds the page size. */
  pageSizeSearchParam?: string;
  /** The "1–10 of 48" text on the left. */
  showRange?: boolean;
  /** Passed to the links: false keeps the scroll position. */
  scroll?: boolean;
  className?: string;
};

/**
 * Wrapped in Suspense because it reads useSearchParams; until that resolves the same bar
 * renders without links (inert), so the layout doesn't jump.
 */
export function Pagination(props: PaginationProps) {
  return (
    <Suspense fallback={<PaginationView {...props} />}>
      <LinkedPagination {...props} />
    </Suspense>
  );
}

function LinkedPagination(props: PaginationProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { pageSearchParam = "page", pageSizeSearchParam = "pageSize", scroll } = props;

  const urlWith = (changes: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams?.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) params.delete(key);
      else params.set(key, value);
    }
    return `${pathname}?${params.toString()}`;
  };

  return (
    <PaginationView
      {...props}
      hrefFor={(p) => urlWith({ [pageSearchParam]: String(p) })}
      onPageSize={(size) => router.push(urlWith({ [pageSizeSearchParam]: size, [pageSearchParam]: null }), { scroll })}
    />
  );
}

/** The props a page control takes, whether it renders as a link or (in the fallback) a button. */
type ControlLook = Pick<
  ButtonProps,
  "size" | "variant" | "joined" | "iconOnly" | "icon" | "className" | "aria-label" | "aria-current" | "children"
>;

/** The bar itself. Without hrefFor it is the Suspense fallback: same look, no links, inert. */
function PaginationView({
  page,
  pageSize,
  totalCount,
  pageSizeOptions,
  showRange = true,
  scroll,
  className,
  hrefFor,
  onPageSize,
}: PaginationProps & { hrefFor?: (page: number) => string; onPageSize?: (size: string) => void }) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const from = totalCount === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, totalCount);
  const placeholder = !hrefFor;

  /** A link to page p, or a plain button in the fallback. */
  const pageControl = (p: number, look: ControlLook) =>
    hrefFor ? <ButtonLink href={hrefFor(p)} scroll={scroll} {...look} /> : <Button {...look} tabIndex={-1} />;

  return (
    <nav
      aria-label="Pagination"
      aria-hidden={placeholder || undefined}
      inert={placeholder}
      className={cx("flex flex-wrap items-center gap-4", showRange ? "justify-between" : "justify-center", className)}
    >
      {showRange && (
        <span className="text-sm text-muted-foreground">
          {from}–{to} of {totalCount}
        </span>
      )}
      <div className="flex items-center gap-3">
        {pageSizeOptions && (
          <Dropdown
            size="xs"
            label="Per page"
            value={String(pageSize)}
            onChange={onPageSize}
            options={pageSizeOptions.map((n) => ({ value: String(n), label: String(n) }))}
          />
        )}
        <div className="flex">
          {current === 1 ? (
            <Button size="xs" joined="first" iconOnly icon={ChevronLeft} aria-label="Previous page" disabled />
          ) : (
            pageControl(current - 1, {
              size: "xs",
              joined: "first",
              iconOnly: true,
              icon: ChevronLeft,
              "aria-label": "Previous page",
            })
          )}

          {pageItems(current, totalPages).map((p) =>
            typeof p === "number" ? (
              <Fragment key={p}>
                {pageControl(p, {
                  size: "xs",
                  variant: p === current ? "primary" : "default",
                  joined: "middle",
                  "aria-current": p === current ? "page" : undefined,
                  "aria-label": `Page ${p}`,
                  className: "min-w-7",
                  children: hrefFor ? <PageLabel>{p}</PageLabel> : p,
                })}
              </Fragment>
            ) : (
              <span key={p} aria-hidden className="-ml-px inline-flex bg-button-lip">
                <span className="inline-flex h-7 min-w-7 -translate-y-[2px] items-center justify-center border border-border bg-button-face px-2 text-xs text-muted-foreground">
                  …
                </span>
              </span>
            )
          )}

          {current === totalPages ? (
            <Button size="xs" joined="last" iconOnly icon={ChevronRight} aria-label="Next page" disabled />
          ) : (
            pageControl(current + 1, {
              size: "xs",
              joined: "last",
              iconOnly: true,
              icon: ChevronRight,
              "aria-label": "Next page",
            })
          )}
        </div>
      </div>
    </nav>
  );
}
