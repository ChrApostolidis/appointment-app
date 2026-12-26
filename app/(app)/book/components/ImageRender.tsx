"use client";

import Image from "next/image";
import { useState } from "react";
import { initialsOf } from "@/app/components/ui/ui";

/** An image that fills its container, or the initials when there is none or it can't load. */
export default function ImageRender({ name, src }: { name: string; src?: string | null }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (!src || failedUrl === src) {
    return (
      <div
        aria-hidden
        className="flex h-full w-full items-center justify-center bg-primary-muted text-2xl font-semibold text-primary"
      >
        {initialsOf(name)}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={`${name} logo`}
      fill
      className="object-cover"
      sizes="120px"
      onError={() => setFailedUrl(src)}
    />
  );
}
