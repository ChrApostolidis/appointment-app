import type { ReactNode } from "react";
import { getCurrentUser } from "@/auth/currentUser";
import Header from "@/app/components/Header";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser({ withFullUser: true });

  return (
    <>
      <Header user={user} />
      {children}
    </>
  );
}
