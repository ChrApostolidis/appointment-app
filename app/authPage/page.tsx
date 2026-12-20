import { redirect } from "next/navigation";
import AuthSwitcher from "@/auth/components/AuthSwitcher";
import { getCurrentUser } from "@/auth/currentUser";
import { homePath } from "@/auth/homePath";

export default async function AuthPage({ searchParams }: { searchParams: Promise<{ role?: string | string[] }> }) {
  const user = await getCurrentUser({ withFullUser: true });
  if (user) redirect(homePath(user));

  // The home page links here with ?role= from "I want to book" and "I take bookings"
  const { role } = await searchParams;
  return <AuthSwitcher signUpAs={role === "user" || role === "provider" ? role : undefined} />;
}
