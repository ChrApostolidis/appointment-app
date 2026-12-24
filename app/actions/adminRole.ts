"use server";

import { updateUserSessionData } from "@/auth/core/session";
import { getCurrentUser } from "@/auth/currentUser";
import { db } from "@/drizzle/db";
import { ProviderTable, UserTable, type UserRole } from "@/drizzle/schema";
import { redis } from "@/redis/redis";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";

const MAX_WRONG_ATTEMPTS = 5;
const ATTEMPT_WINDOW_SECONDS = 15 * 60;

/** Makes the signed-in user an admin if the passcode is right. Returns an error message, or nothing on success. */
export async function enterAdmin(password: string): Promise<string | undefined> {
  const user = await getCurrentUser({ withFullUser: true });
  if (!user) return "Please sign in to continue.";
  // Their role could not be restored on the way out, since they have no profile yet.
  if (user.isProfileComplete === "toRegister") {
    return "Finish setting up your profile before entering admin.";
  }

  const correctPassword = process.env.ADMIN_PASS;
  if (!correctPassword) return "Admin access is not available.";

  // Fails closed: without the attempt counter the passcode could be guessed freely.
  const key = `admin-pass:${user.id}`;
  try {
    // Counted before comparing, so parallel requests cannot slip past the limit.
    // One transaction, and NX keeps the first expiry, so the key can never be left without one.
    const [attempts] = await redis
      .multi()
      .incr(key)
      .expire(key, ATTEMPT_WINDOW_SECONDS, "NX")
      .exec<[number, number]>();
    if (attempts > MAX_WRONG_ATTEMPTS) return "Too many wrong attempts. Try again in 15 minutes.";
    if (password !== correctPassword) return "Incorrect passcode. Try again.";
    await redis.del(key);
  } catch (error) {
    console.error("Admin passcode rate limit check failed:", error);
    return "Could not check the passcode. Please try again later.";
  }

  await setRole(user.id, "admin");
}

/** Gives an admin their normal role back. The database is left alone for anyone else. */
export async function exitAdmin() {
  const user = await getCurrentUser({ withFullUser: true, redirectIfNotFound: true });
  if (user.role !== "admin") {
    // Admin was already left in another session: bring this one in line with the database.
    const session = await getCurrentUser();
    if (session?.role === "admin") await updateUserSessionData(user, await cookies());
    return;
  }

  const provider = await db.query.ProviderTable.findFirst({
    columns: { id: true },
    where: eq(ProviderTable.userId, user.id),
  });

  await setRole(user.id, provider ? "provider" : "user");
}

// Not exported, so it cannot be called from the browser.
async function setRole(userId: string, role: UserRole) {
  const [updatedUser] = await db
    .update(UserTable)
    .set({ role })
    .where(eq(UserTable.id, userId))
    .returning({ id: UserTable.id, role: UserTable.role, isProfileComplete: UserTable.isProfileComplete });

  await updateUserSessionData(updatedUser, await cookies());
}
