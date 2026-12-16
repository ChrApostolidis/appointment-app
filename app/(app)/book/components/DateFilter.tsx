"use client";

import { X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DatePicker } from "@/app/components/ui/DatePicker";
import { Button } from "@/app/components/ui/ui";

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

/** Optional ?date= that the provider cards pass on to the provider page. A date picker, plus a clear button once a date is set. */
export default function DateFilter() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const date = searchParams.get("date") ?? "";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const setDate = (value: string | null) => setDateParam(value, searchParams, pathname, router.replace);

  return (
    <div className="mb-4 flex items-center gap-1.5">
      <DatePicker label="Preferred date" placeholder="Any day" value={date || null} minDate={today} onChange={setDate} />
      {date && (
        <Button variant="transparent" size="sm" iconOnly icon={X} aria-label="Clear preferred date" onClick={() => setDate(null)} />
      )}
    </div>
  );
}
