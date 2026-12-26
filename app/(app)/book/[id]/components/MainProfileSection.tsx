import Image from "next/image";
import { CalendarClock, MapPin } from "lucide-react";
import { singleProvider } from "../../actions/actions";
import ButtonSection from "./ConfirmBookingSection";
import { WorkingHours } from "@/app/(app)/profile/data/hoursData";
import { Service } from "@/drizzle/schema";
import { Avatar, Panel } from "@/app/components/ui/ui";
import { APP_TIME_ZONE } from "@/lib/appTime";
import ProviderRating from "@/app/(app)/ratings/components/ProviderRating";
import type { RatingSummary } from "@/app/(app)/ratings/schema";

type MainProfileSectionProps = {
  provider: singleProvider;
  nextAvailableSlot: { startAt: Date; endAt: Date } | undefined;
  workingHours: WorkingHours;
  providerId: string;
  services: Service[];
  initialDate?: string;
  autoOpen?: boolean;
  /** null when nobody has rated them, left out when ratings weren't read. */
  rating?: RatingSummary | null;
};

export default async function MainProfileSection({
  provider,
  nextAvailableSlot,
  providerId,
  workingHours,
  services,
  initialDate,
  autoOpen,
  rating,
}: MainProfileSectionProps) {
  const formattedNextSlot = nextAvailableSlot
    ? new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "numeric",
        hour12: false,
        timeZone: APP_TIME_ZONE,
      }).format(nextAvailableSlot.startAt)
    : null;

  return (
    <Panel>
      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:p-6">
        <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-md border border-border bg-surface-sunken sm:h-32 sm:w-32">
          {provider.logoUrl ? (
            <Image
              src={provider.logoUrl}
              alt={`${provider.businessName} logo`}
              fill
              className="object-cover"
              sizes="128px"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Avatar name={provider.businessName} size="lg" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-medium text-foreground">{provider.businessName}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">{provider.serviceCategory}</p>
          {rating !== undefined && (
            <div className="mt-1.5">
              <ProviderRating rating={rating} spelledOut />
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              {provider.location}
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarClock className="h-4 w-4" />
              <span>Next available:</span>
              <span className={formattedNextSlot ? "font-medium text-success" : "text-muted-foreground"}>
                {formattedNextSlot ?? "No available slots"}
              </span>
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <ButtonSection
              provider={provider}
              providerId={providerId}
              workingHours={workingHours}
              services={services}
              initialDate={initialDate}
              autoOpen={autoOpen}
            />
          </div>
        </div>
      </div>
    </Panel>
  );
}
