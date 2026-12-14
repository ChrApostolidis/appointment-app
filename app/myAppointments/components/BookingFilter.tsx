"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { UnderlineTabs } from "@/app/components/ui/ui";
import { AppointmentStatusTab, StatusCounts } from "../actions/actions";

const TABS: AppointmentStatusTab[] = [
  "All",
  "Pending",
  "Upcoming",
  "Completed",
  "Cancelled",
];

export default function BookingFilter({
  currentTab,
  statusCounts,
}: {
  currentTab: AppointmentStatusTab;
  statusCounts: StatusCounts;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const goTo = (tab: AppointmentStatusTab) => {
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    params.set("tab", tab);
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return (
    <div className="no-scrollbar mb-4 overflow-x-auto">
      <div className="min-w-max">
        <UnderlineTabs
          id="my-appointments"
          value={currentTab}
          onChange={goTo}
          tabs={TABS.map((tab) => ({
            value: tab,
            label: tab,
            count: statusCounts[tab],
          }))}
        />
      </div>
    </div>
  );
}
