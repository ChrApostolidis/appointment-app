import { getCurrentUser } from "@/auth/currentUser";
import { PageHeader } from "@/app/components/ui/ui";
import { PageContainer } from "@/app/components/ui/PageContainer";
import Header from "../components/Header";
import SpecialistFinder from "./components/SpecialistFinder";
import DateFilter from "./components/DateFilter";
import Filters from "./components/Filters";
import ProfileCard from "./components/ProfileCard";
import { getFilteredProviders, providers } from "./actions/actions";
import { Suspense } from "react";
import Loading from "./components/Loading";
import { Pagination } from "@/app/components/ui/Pagination";

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const currentUser = await getCurrentUser({ withFullUser: true });
  // Search Params
  const sp = await searchParams;
  const rawServiceCategory = sp?.serviceCategory;
  const serviceCategory = rawServiceCategory;
  const rawDate = sp?.date;
  const date = Array.isArray(rawDate) ? rawDate[0] : rawDate;

  // Pagination
  const page = sp["page"] ?? "1";
  const per_page = sp["per_page"] ?? "4";

  const {
    filteredProviders,
    totalCount,
  }: {
    filteredProviders: providers[];
    totalCount: number;
  } = await getFilteredProviders(
    {
      serviceCategory: serviceCategory,
    },
    page,
    per_page
  );

  if (!currentUser) {
    return "User not found";
  }

  return (
    <div className="bg-background">
      <Header user={currentUser} />
      <PageContainer>
        <PageHeader
          title="Book an appointment"
          subtitle="Find a provider, pick a time, done."
        />
        <SpecialistFinder />
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
          <Filters />
          <div className="min-w-0 flex-1">
            <DateFilter />
            <Suspense fallback={<Loading>Loading providers...</Loading>}>
              {filteredProviders && (
                <ProfileCard providers={filteredProviders} date={date} />
              )}
            </Suspense>
            {filteredProviders.length > 0 && (
              <div className="mt-4">
                <Pagination
                  className="w-full"
                  page={Number(page)}
                  pageSize={Number(per_page)}
                  totalCount={totalCount}
                />
              </div>
            )}
          </div>
        </div>
      </PageContainer>
    </div>
  );
}
