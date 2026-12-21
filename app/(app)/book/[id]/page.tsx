"use server";

import {
  getNextAvailableSlot,
  getProviderById,
  singleProvider,
} from "../actions/actions";
import { getCurrentUser } from "@/auth/currentUser";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import MainProfileSection from "./components/MainProfileSection";
import ServiceSection from "./components/ServicesSection";
import { getProviderWorkingHoursById } from "@/app/(app)/profile/actions/profileActions";
import { getProviderServices } from "@/app/(app)/providerServices/actions/serviceActions";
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
  const currentUser = await getCurrentUser({
    withFullUser: true,
    redirectIfNotFound: true,
  });

  const provider: singleProvider | null = await getProviderById(id);
  if (!provider) notFound();

  const [nextAvailableSlot, workingHours, services] = await Promise.all([
    getNextAvailableSlot(id),
    getProviderWorkingHoursById(id),
    getProviderServices(id, true),
  ]);

  return (
    <div className="min-h-screen bg-background">
      <PageContainer>
        <div className="mb-4">
          <ButtonLink href="/book" variant="transparent" size="sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to providers
          </ButtonLink>
        </div>

        <div className="space-y-4">
          <MainProfileSection
            provider={provider}
            nextAvailableSlot={nextAvailableSlot}
            providerId={id}
            workingHours={workingHours}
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
      </PageContainer>
    </div>
  );
}
