"use client";

import { MapPin, SearchX } from "lucide-react";
import Link from "next/link";
import { ListCard } from "@/app/components/ui/ListCard";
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
          <ListCard
            key={provider.userId}
            className="transition-colors duration-150 hover:border-primary/50"
            media={
              <>
                <ImageRender name={provider.businessName} src={provider.logoUrl} />
                {provider.rating === null && <NewTag />}
              </>
            }
            mediaLink={{
              href,
              label: `View ${provider.businessName}${provider.rating === null ? ", new" : ""}`,
            }}
            corner={provider.rating && <ProviderRating rating={provider.rating} />}
            actions={
              <ButtonLink href={href} variant="primary" size="sm">
                Book
              </ButtonLink>
            }
          >
            <h3 className="truncate text-base font-medium text-foreground">
              <Link
                href={href}
                className="rounded-sm underline-offset-2 transition-colors hover:text-primary hover:underline"
              >
                {provider.businessName}
              </Link>
            </h3>
            <p className="truncate text-sm text-muted-foreground">{provider.serviceCategory}</p>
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
          </ListCard>
        );
      })}
    </div>
  );
}
