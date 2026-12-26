"use client";

import Image from "next/image";
import { useState } from "react";
import { initialsOf } from "@/app/components/ui/ui";
import { singleProvider } from "../actions/actions";

/** Provider image that fills its container, or the initials when there is none or it can't load. */
export default function ImageRender({ provider }: { provider: singleProvider }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (!provider.logoUrl || failedUrl === provider.logoUrl) {
    return (
      <div
        aria-hidden
        className="flex h-full w-full items-center justify-center bg-primary-muted text-2xl font-semibold text-primary"
      >
        {initialsOf(provider.businessName)}
      </div>
    );
  }

  return (
    <Image
      src={provider.logoUrl}
      alt={`${provider.businessName} logo`}
      fill
      className="object-cover"
      sizes="120px"
      onError={() => setFailedUrl(provider.logoUrl ?? null)}
    />
  );
}
