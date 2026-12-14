"use server";

import Header from "@/app/components/Header";
import {
  getNextAvailableSlot,
  getProviderById,
  singleProvider,
} from "../actions/actions";
import { getCurrentUser } from "@/auth/currentUser";
import { ArrowLeft } from "lucide-react";
import MainProfileSection from "./components/MainProfileSection";
import ServiceSection from "./components/ServicesSection";
import ProviderNotFound from "./components/ProviderNotFound";
import { getProviderWorkingHoursById } from "@/app/profile/actions/profileActions";
import { getProviderServices } from "@/app/providerServices/actions/serviceActions";
import { PageContainer } from "@/app/components/ui/PageContainer";
import { ButtonLink } from "@/app/components/ui/ui";

export default async function ProviderProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const rawDate = sp?.date;
  const initialDate = Array.isArray(rawDate) ? rawDate[0] : rawDate;
  const autoOpen = sp?.autoOpen === "true";
  const currentUser = await getCurrentUser({ withFullUser: true });

  const provider: singleProvider | null = await getProviderById(id);

  if (!currentUser) {
    return "User not found";
  }

  const nextAvailableSlot = await getNextAvailableSlot(id);

  const workingHours = await getProviderWorkingHoursById(id);

  const services = await getProviderServices(id, true);

  return (
    <div className="min-h-screen bg-background">
      <Header user={currentUser} />
      <PageContainer>
        <div className="mb-4">
          <ButtonLink href="/book" variant="transparent" size="sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to providers
          </ButtonLink>
        </div>

        {provider?.logoUrl ? (
          <div className="space-y-4">
            <MainProfileSection
              provider={provider}
              nextAvailableSlot={nextAvailableSlot}
              providerId={id}
              workingHours={workingHours}
              userId={currentUser.id}
              services={services}
              initialDate={initialDate}
              autoOpen={autoOpen}
            />
            <ServiceSection
              provider={provider}
              providerId={id}
              userRole={currentUser.role}
              currentUserId={currentUser.id}
              services={services}
            />
          </div>
        ) : (
          <ProviderNotFound />
        )}
      </PageContainer>
    </div>
  );
}
