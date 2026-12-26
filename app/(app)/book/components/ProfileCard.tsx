"use client";

import { MapPin, SearchX } from "lucide-react";
import Link from "next/link";
import { ButtonLink, EmptyState, Panel } from "@/app/components/ui/ui";
import type { providers } from "../actions/actions";
import ImageRender from "./ImageRender";
import NewTag from "@/app/(app)/ratings/components/NewTag";
import ProviderRating from "@/app/(app)/ratings/components/ProviderRating";

export default function ProfileCard({
  providers,
  date,
  demo = false,
}: {
  providers: providers[];
  date?: string;
  /** Made up providers on the home page: they have no page, so their links go to the list. */
  demo?: boolean;
}) {
  if (providers.length === 0) {
    return (
      <div className="min-w-0 flex-1">
        <Panel>
          <EmptyState
            icon={SearchX}
            title="No providers found"
            text="Try another profession or clear the filters to see everyone."
            action={<ButtonLink href="/book">Clear filters</ButtonLink>}
          />
        </Panel>
      </div>
    );
  }

  return (
    <div className="min-w-0 flex-1 space-y-3">
      {providers.map((provider) => {
        const href = demo ? "/book" : `/book/${provider.userId}${date ? `?date=${date}` : ""}`;
        return (
          <div
            key={provider.userId}
            className="relative flex flex-col rounded-md border border-border bg-surface transition-colors duration-150 hover:border-primary/50 sm:flex-row"
          >
            <Link
              href={href}
              aria-label={`View ${provider.businessName}${provider.rating === null ? ", new" : ""}`}
              className="relative mt-4 ml-4 h-20 w-20 shrink-0 overflow-hidden rounded-md bg-surface-sunken transition-opacity hover:opacity-80 sm:m-0 sm:h-auto sm:w-[120px] sm:rounded-r-none sm:rounded-l-[5px]"
            >
              <ImageRender provider={provider} />
              {provider.rating === null && <NewTag />}
            </Link>

            <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-medium text-foreground">
                  <Link
                    href={href}
                    className="rounded-sm underline-offset-2 transition-colors hover:text-primary hover:underline"
                  >
                    {provider.businessName}
                  </Link>
                </h3>
                <p className="text-sm text-muted-foreground">
                  {provider.serviceCategory}
                </p>
                <p className="mt-1 truncate text-sm text-muted-foreground">
                  {provider.description || "No description available."}
                </p>
                <div className="mt-2 flex flex-col gap-x-4 gap-y-1 text-xs text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {provider.location}
                  </span>
                  {provider.nextSlotLabel ? (
                    <span className="flex items-center gap-1.5 font-medium text-success">
                      <span className="h-1.5 w-1.5 rounded-full bg-success" />
                      Next available: {provider.nextSlotLabel}
                    </span>
                  ) : (
                    <span>No times available yet</span>
                  )}
                </div>
              </div>

              {/* The rating sits top right, so rated and new providers get cards of the same height */}
              <div className="flex shrink-0 flex-col sm:items-end sm:self-stretch">
                {provider.rating && (
                  <div className="absolute top-4 right-4 sm:static">
                    <ProviderRating rating={provider.rating} />
                  </div>
                )}
                <ButtonLink
                  href={href}
                  variant="primary"
                  size="sm"
                  className="w-full sm:mt-auto sm:w-auto"
                >
                  Book
                </ButtonLink>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
