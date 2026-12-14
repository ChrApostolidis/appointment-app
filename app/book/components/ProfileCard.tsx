"use client";

import { Clock, MapPin, SearchX } from "lucide-react";
import Link from "next/link";
import { ButtonLink, EmptyState, Panel } from "@/app/components/ui/ui";
import type { providers } from "../actions/actions";
import ImageRender from "./ImageRender";

export default function ProfileCard({
  providers,
  date,
}: {
  providers: providers[];
  date?: string;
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
        const href = `/book/${provider.userId}${date ? `?date=${date}` : ""}`;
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
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h3 className="text-base font-medium text-foreground">
                  <Link
                    href={href}
                    className="rounded-sm underline-offset-2 transition-colors hover:text-primary hover:underline"
                  >
                    {provider.businessName}
                  </Link>
                </h3>
                <span className="rounded-[5px] border border-border px-1.5 text-xs text-muted-foreground">
                  {provider.serviceCategory}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {provider.description || "No description available."}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  Thessaloniki
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  09:00–18:00
                </span>
                <span className="flex items-center gap-1.5 font-medium text-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" />
                  Available
                </span>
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
