"use server";

import { redirect } from "next/navigation";
import {
  completeSignUpCustomerSchema,
  completeSignUpProviderSchema,
  signInSchema,
  signUpSchema,
} from "../schema";
import { z } from "zod";
import { db } from "@/drizzle/db";
import { eq } from "drizzle-orm";
import {
  CustomerTable,
  ProviderTable,
  UserTable,
  logoInfoTable,
} from "@/drizzle/schema";
import {
  comparePasswords,
  generateSalt,
  hashPassword,
} from "../core/passwordHasher";
import {
  createUserSession,
  removeUserFromSession,
  updateUserSessionData,
} from "../core/session";
import { cookies } from "next/headers";
import { sendWelcomeEmail } from "@/lib/mail";
import { CUSTOMER_HOME, homePath } from "../homePath";
import { getCurrentUser } from "../currentUser";
import { uploadedLogoKey } from "@/lib/logoStorage";

const SIGN_UP_FAILED = "Could not create your account. Try again later.";
const REGISTRATION_FAILED = "Could not complete your registration. Try again later.";
const REGISTRATION_NOT_ALLOWED = "Unable to complete registration";

/** The signed-in account, if it has this role and has not finished signing up. Read from the database, as the session can be stale. */
async function getUserToRegister(role: "user" | "provider") {
  const user = await getCurrentUser({ withFullUser: true });
  return user?.role === role && user.isProfileComplete === "toRegister" ? user : null;
}

export async function signIn(unsafeData: z.infer<typeof signInSchema>) {
  const { success, data } = signInSchema.safeParse(unsafeData);

  if (!success) return "Unable to Log In";

  const user = await db.query.UserTable.findFirst({
    columns: {
      password: true,
      salt: true,
      id: true,
      role: true,
      email: true,
      isProfileComplete: true,
    },
    where: eq(UserTable.email, data.email),
  });

  if (!user) return "User not found";

  const isCorrectPassword = await comparePasswords({
    hashedPassword: user.password,
    password: data.password,
    salt: user.salt,
  });

  if (!isCorrectPassword) return "Unable to log in";

  await createUserSession(user, await cookies());

  redirect(homePath(user));
}

export async function signUp(unsafeData: z.infer<typeof signUpSchema>) {
  const { success, data } = signUpSchema.safeParse(unsafeData);

  if (!success) return "Unable to create account";
  let existingUser;

  try {
    existingUser = await db.query.UserTable.findFirst({
      where: eq(UserTable.email, data.email),
    });
  } catch (err) {
    console.error("DB query failed:", err);
    return "Database unavailable. Try again later.";
  }

  if (existingUser) return "User already exists";

  try {
    const salt = generateSalt();
    const hashedPassword = await hashPassword(data.password, salt);

    const [user] = await db
      .insert(UserTable)
      .values({
        name: data.name,
        email: data.email,
        password: hashedPassword,
        salt,
        role: data.role,
        isProfileComplete: "toRegister",
      })
      .returning({
        id: UserTable.id,
        role: UserTable.role,
        isProfileComplete: UserTable.isProfileComplete,
      });
    if (user == null) return SIGN_UP_FAILED;

    await createUserSession(user, await cookies());

    await sendWelcomeEmail(data.email, { firstName: data.name, role: data.role });

  } catch (error) {
    console.error("Error creating user:", error);
    return SIGN_UP_FAILED;
  }

  // A new customer or provider goes to their registration form first
  redirect(homePath({ role: data.role, isProfileComplete: "toRegister" }));
}

export async function completeSignUpAsProvider(
  unsafeData: z.infer<typeof completeSignUpProviderSchema>
) {
  // Validate input data
  const { success, data } = completeSignUpProviderSchema.safeParse(unsafeData);
  if (!success) return "Unable to complete registration";
  const { logoId, logoUrl, businessName, serviceCategory, description, location } = data;

  // Only accept a logo this app uploaded to its own bucket, under the key it was given.
  if (!logoId || !logoUrl) return "Please select a business logo";
  if (uploadedLogoKey(logoUrl) !== logoId) return "That logo upload is not valid";

  try {
    const user = await getUserToRegister("provider");
    if (!user) return REGISTRATION_NOT_ALLOWED;

    // All or nothing, so a failed save can be retried
    await db.batch([
      db.insert(logoInfoTable).values({ userId: user.id, logoUrl, logoId }),
      db.insert(ProviderTable).values({
        userId: user.id,
        logoId,
        businessName,
        serviceCategory,
        description,
        location,
      }),
      db.update(UserTable).set({ isProfileComplete: "completed" }).where(eq(UserTable.id, user.id)),
    ]);

    // Sync session data so middleware will see the user as completed
    await updateUserSessionData(
      { id: user.id, role: user.role, isProfileComplete: "completed" },
      await cookies()
    );
  } catch (error) {
    console.error("Error completing registration:", error);
    return REGISTRATION_FAILED;
  }
  redirect("/dashboard");
}

export async function completeSignUpAsCustomer(
  unsafeData: z.infer<typeof completeSignUpCustomerSchema>
) {
  // Validate input data
  const { success, data } = completeSignUpCustomerSchema.safeParse(unsafeData);
  if (!success) return "Unable to complete registration";

  try {
    const user = await getUserToRegister("user");
    if (!user) return REGISTRATION_NOT_ALLOWED;

    await db.batch([
      db.insert(CustomerTable).values({
        userId: user.id,
        interests: data.interests,
        location: data.location,
      }),
      db.update(UserTable).set({ isProfileComplete: "completed" }).where(eq(UserTable.id, user.id)),
    ]);

    // Sync session data so middleware will see the user as completed
    await updateUserSessionData(
      { id: user.id, role: user.role, isProfileComplete: "completed" },
      await cookies()
    );
  } catch (error) {
    console.error("Error completing registration:", error);
    return REGISTRATION_FAILED;
  }
  redirect(CUSTOMER_HOME);
}

export async function logOut() {
  await removeUserFromSession(await cookies());
  redirect("/authPage");
}
