"use client";

import Image from "next/image";
import { Avatar } from "@/app/components/ui/ui";
import { singleProvider } from "../actions/actions";

/** Provider logo, or the initials avatar when there is none. Fixed 56px square. */
export default function ImageRender({
  provider,
  className,
}: {
  provider: singleProvider;
  className?: string;
}) {
  if (!provider.logoUrl) {
    return <Avatar name={provider.businessName} size="lg" />;
  }

  return (
    <div
      className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-surface-sunken ${className ?? ""}`}
    >
      <Image
        src={provider.logoUrl}
        alt={`${provider.businessName} logo`}
        fill
        className="object-cover"
        sizes="56px"
      />
    </div>
  );
}
