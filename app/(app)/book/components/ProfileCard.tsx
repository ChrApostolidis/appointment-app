"use client";

import { MapPin, SearchX } from "lucide-react";
import Link from "next/link";
import { ButtonLink, EmptyState, Panel } from "@/app/components/ui/ui";
import type { providers } from "../actions/actions";
import ImageRender from "./ImageRender";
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
            className="flex flex-col gap-4 rounded-md border border-border bg-surface p-4 transition-colors duration-150 hover:border-primary/50 sm:flex-row sm:items-center"
          >
            <Link
              href={href}
              aria-label={`View ${provider.businessName}`}
              className="w-fit shrink-0 rounded-md transition-opacity hover:opacity-80"
            >
              <ImageRender provider={provider} />
            </Link>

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
              {provider.rating !== undefined && (
                <div className="mt-1">
                  <ProviderRating rating={provider.rating} />
                </div>
              )}
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {provider.description || "No description available."}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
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

            <ButtonLink
              href={href}
              variant="primary"
              size="sm"
              className="w-full sm:w-auto"
            >
              Book
            </ButtonLink>
          </div>
        );
      })}
    </div>
  );
}
