"use client";

import Image from "next/image";
import { useId, useState } from "react";

const CELL = 44;
// Wider than the page, so the picked day shows once
const COLUMNS = 26;
const ROWS = 4;
const BOOKED = new Set([3, 9, 15, 20, 24, 28, 35, 39, 44, 49, 56, 61, 67, 70, 75, 83, 88, 92, 97, 101]);
const PICKED = 31;

/** Rows of calendar days, a few of them taken and one picked. */
function DefaultCover() {
  const id = useId();
  return (
    <svg className="absolute inset-0 h-full w-full text-white">
      <defs>
        <pattern id={id} width={CELL * COLUMNS} height={CELL * ROWS} patternUnits="userSpaceOnUse">
          {Array.from({ length: COLUMNS * ROWS }, (_, i) => (
            <rect
              key={i}
              x={(i % COLUMNS) * CELL + 4}
              y={Math.floor(i / COLUMNS) * CELL + 4}
              width={CELL - 8}
              height={CELL - 8}
              rx={6}
              fill="currentColor"
              fillOpacity={i === PICKED ? 0.8 : BOOKED.has(i) ? 0.26 : 0.09}
            />
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** A provider's cover filling its container, or the default one when there is none or it can't load. Decoration only. */
export default function CoverImage({ src, sizes }: { src: string | null; sizes: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showCover = src && failedUrl !== src;

  return (
    <div
      aria-hidden
      className="relative h-full w-full overflow-hidden bg-linear-to-r from-[#0f766e] via-[#0e7490] to-[#1d4ed8]"
    >
      {showCover ? (
        <Image src={src} alt="" fill sizes={sizes} className="object-cover" onError={() => setFailedUrl(src)} />
      ) : (
        <DefaultCover />
      )}
    </div>
  );
}
