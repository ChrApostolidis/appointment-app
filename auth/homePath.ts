import type { UserRole } from "@/drizzle/schema";

/** Where customers land. Every signed-in user can open it, so it is also the safe fallback. */
export const CUSTOMER_HOME = "/book";

/** A signed-in user's home: after sign in, on logo clicks, and when a page is not for their role. */
export function homePath(user: { role: UserRole; isProfileComplete: string }) {
  if (user.role === "admin") return "/admin";
  // isProfileComplete is a string ("toRegister" or "completed"), so compare it, not its truthiness.
  if (user.isProfileComplete === "toRegister") {
    return user.role === "provider" ? "/registerForms/provider" : "/registerForms/customer";
  }
  return user.role === "provider" ? "/dashboard" : CUSTOMER_HOME;
}
