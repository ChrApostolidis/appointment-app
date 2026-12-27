import Image from "next/image";
import { Avatar, Panel, PanelHeader, PanelRow } from "@/app/components/ui/ui";
import CoverImage from "@/app/(app)/book/components/CoverImage";
import WorkingHours from "../components/WorkingHours";
import ClosedDates from "../components/ClosedDates";
import EditProviderProfile from "./EditProviderProfile";
import { FullProviderData } from "../actions/profileActions";
import { StoredWeeklyHours } from "@/drizzle/schema";

type ProviderProfileProps = {
  provider: FullProviderData;
  data: StoredWeeklyHours | null;
  closedDates: string[];
};

export default function ProviderProfile({
  provider,
  data,
  closedDates,
}: ProviderProfileProps) {
  return (
    <div className="space-y-5">
      <Panel>
        <PanelHeader title="Profile" action={<EditProviderProfile provider={provider} />} />
        <PanelRow label="Logo">
          {provider.logoUrl ? (
            <Image
              src={provider.logoUrl}
              alt={provider.businessName}
              className="h-14 w-14 rounded-md border border-border object-cover"
              width={56}
              height={56}
            />
          ) : (
            <Avatar name={provider.businessName} size="lg" />
          )}
        </PanelRow>
        <PanelRow label="Cover image">
          <div className="h-14 w-56 max-w-full overflow-hidden rounded-md border border-border">
            <CoverImage src={provider.coverUrl} sizes="224px" />
          </div>
        </PanelRow>
        <PanelRow label="Business name">
          <span className="text-sm text-foreground md:text-right">
            {provider.businessName}
          </span>
        </PanelRow>
        <PanelRow label="Profession">
          <span className="text-sm text-foreground md:text-right">
            {provider.serviceCategory}
          </span>
        </PanelRow>
        <PanelRow label="Description">
          <span className="text-sm text-muted-foreground md:text-right">
            {provider.description || "No description yet."}
          </span>
        </PanelRow>
        <PanelRow label="Your name">
          <span className="text-sm text-foreground md:text-right">
            {provider.name}
          </span>
        </PanelRow>
        <PanelRow label="Email">
          <span className="text-sm text-foreground break-all md:text-right">
            {provider.email}
          </span>
        </PanelRow>
        <PanelRow label="Location">
          <span className="text-sm text-foreground md:text-right">
            {provider.location}
          </span>
        </PanelRow>
        <PanelRow label="Member since">
          <span className="text-sm text-foreground md:text-right">
            {new Date(provider.createdAt).getFullYear()}
          </span>
        </PanelRow>
      </Panel>
      <WorkingHours data={data} />
      <ClosedDates initialDates={closedDates} />
    </div>
  );
}
