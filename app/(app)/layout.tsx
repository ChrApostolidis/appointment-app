import type { ReactNode } from "react";
import { getCurrentUser } from "@/auth/currentUser";
import Header from "@/app/components/Header";
import { getUserLogoUrl } from "@/auth/userLogo";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser({ withFullUser: true });
  const logoUrl = user?.role === "provider" ? await getUserLogoUrl(user.id) : null;

  return (
    <>
      <Header user={user && { ...user, logoUrl }} />
      {children}
    </>
  );
}
