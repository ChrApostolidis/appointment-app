"use client";

import { CalendarDays, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/app/components/ui/ui";

function setDateParam(
  value: string | null,
  searchParams: URLSearchParams,
  pathname: string,
  replace: (href: string, opts: { scroll: boolean }) => void
) {
  const params = new URLSearchParams(searchParams);
  if (value) params.set("date", value);
  else params.delete("date");
  const query = params.toString();
  replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
}

/** Optional ?date= that the provider cards pass on to the provider page. Shown as a date field and a D10 chip. */
export default function DateFilter() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const date = searchParams.get("date") ?? "";
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        <CalendarDays className="h-4 w-4" />
        <span>Preferred date</span>
        <Input
          type="date"
          value={date}
          min={today}
          onChange={(e) =>
            setDateParam(e.target.value || null, searchParams, pathname, router.replace)
          }
          className="w-auto"
        />
      </label>
      {date && (
        <span className="inline-flex h-7 items-center gap-1.5 rounded-md border border-b-2 border-border bg-surface-sunken pr-1 pl-2.5 text-sm text-foreground">
          <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
          {date}
          <button
            type="button"
            aria-label={`Remove date ${date}`}
            onClick={() => setDateParam(null, searchParams, pathname, router.replace)}
            className="cursor-pointer rounded p-0.5 text-subtle hover:bg-surface-hover hover:text-danger"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </span>
      )}
    </div>
  );
}
