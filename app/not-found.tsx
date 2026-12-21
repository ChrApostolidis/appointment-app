import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/auth/currentUser";
import { homePath } from "@/auth/homePath";
import NotFoundState from "@/app/components/NotFoundState";
import { Logo } from "@/app/components/ui/Logo";
import { PageContainer } from "@/app/components/ui/PageContainer";

export const metadata: Metadata = {
  title: "Page not found | AppointMe",
};

// A plain logo bar, not the full Header: this file is loaded with every route.
export default async function NotFound() {
  const user = await getCurrentUser();
  const home = user ? homePath(user) : "/";

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-surface">
        <div className="flex h-14 items-center px-4 lg:px-6">
          <Link href={home} className="text-foreground">
            <Logo className="h-[22px] w-auto" />
          </Link>
        </div>
      </header>
      <PageContainer size="narrow">
        <NotFoundState
          title="Page not found"
          text="We couldn't find this page. Check the address or go back to AppointMe."
          href={home}
          label="Back to AppointMe"
        />
      </PageContainer>
    </div>
  );
}
