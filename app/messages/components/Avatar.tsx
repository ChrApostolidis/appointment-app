"use client";

import { useState } from "react";

const SIZE_CLASSES = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
} as const;

export default function Avatar({
  name,
  logoUrl,
  size = "md",
}: {
  name: string;
  logoUrl: string | null;
  size?: keyof typeof SIZE_CLASSES;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = logoUrl && failedUrl !== logoUrl;

  return (
    <div
      className={`${SIZE_CLASSES[size]} shrink-0 overflow-hidden rounded-md bg-primary-muted text-primary flex items-center justify-center font-semibold`}
      aria-hidden="true"
    >
      {showImage ? (
        // Plain <img>: logos may come from hosts not whitelisted in next.config
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logoUrl}
          alt=""
          className="w-full h-full object-cover"
          onError={() => setFailedUrl(logoUrl)}
        />
      ) : (
        <span>{name.trim().charAt(0).toUpperCase() || "?"}</span>
      )}
    </div>
  );
}
