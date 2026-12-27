import { CalendarClock, MapPin } from "lucide-react";
import { AppointmentSlot, singleProvider } from "../../actions/actions";
import CoverImage from "../../components/CoverImage";
import ImageRender from "../../components/ImageRender";
import ButtonSection from "./ConfirmBookingSection";
import { WorkingHours } from "@/app/(app)/profile/data/hoursData";
import { Service } from "@/drizzle/schema";
import { Panel } from "@/app/components/ui/ui";
import { APP_TIME_ZONE } from "@/lib/appTime";
import NewTag from "@/app/(app)/ratings/components/NewTag";
import ProviderRating from "@/app/(app)/ratings/components/ProviderRating";
import type { RatingSummary } from "@/app/(app)/ratings/schema";

type MainProfileSectionProps = {
  provider: singleProvider;
  /** Free times on the first day that has any, empty when there are none. */
  nextDaySlots: AppointmentSlot[];
  closedDates: string[];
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
  nextDaySlots,
  closedDates,
  providerId,
  workingHours,
  services,
  initialDate,
  autoOpen,
  rating,
}: MainProfileSectionProps) {
  const nextSlot = nextDaySlots.at(0);
  const formattedNextSlot = nextSlot
    ? new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "numeric",
        hour12: false,
        timeZone: APP_TIME_ZONE,
      }).format(nextSlot.startAt)
    : null;

  return (
    <Panel className="overflow-hidden">
      <div className="relative h-32 sm:h-44">
        <CoverImage src={provider.coverUrl} sizes="(min-width: 1152px) 1104px, 100vw" />
        {rating === null && <NewTag />}
      </div>

      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:gap-5">
            {/* Sits on the cover's edge */}
            <div className="relative -mt-12 h-24 w-24 shrink-0 overflow-hidden rounded-md bg-surface ring-4 ring-surface sm:h-28 sm:w-28">
              <ImageRender name={provider.businessName} src={provider.logoUrl} />
            </div>
            <div className="min-w-0 sm:pt-4">
              <h1 className="text-2xl font-medium wrap-break-word text-foreground">{provider.businessName}</h1>
              <p className="mt-0.5 text-sm text-muted-foreground">{provider.serviceCategory}</p>
            </div>
          </div>

          <div className="shrink-0">
            <ButtonSection
              provider={provider}
              providerId={providerId}
              workingHours={workingHours}
              services={services}
              closedDates={closedDates}
              initialDate={initialDate}
              autoOpen={autoOpen}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border-muted pt-4 text-sm text-muted-foreground">
          {rating && <ProviderRating rating={rating} spelledOut />}
          <span className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4" />
            {provider.location}
          </span>
          <span className="flex items-start gap-1.5">
            <CalendarClock className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Next available:{" "}
              {formattedNextSlot ? (
                <ButtonSection
                  provider={provider}
                  providerId={providerId}
                  workingHours={workingHours}
                  services={services}
                  closedDates={closedDates}
                  nextSlot={{ label: formattedNextSlot, daySlots: nextDaySlots }}
                />
              ) : (
                "No available slots"
              )}
            </span>
          </span>
        </div>
      </div>
    </Panel>
  );
}
