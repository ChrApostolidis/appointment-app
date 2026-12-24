import { z } from "zod"
import { categories } from "@/app/registerForms/data"

export const locationSchema = z
  .string()
  .trim()
  .min(2, "Location is required")
  .max(100, "Location must be 100 characters or less")

const categoryNames = categories.map((c) => c.name)

/** Business details, checked the same way at sign-up and when editing the profile. */
export const providerFields = {
  businessName: z.string().trim().min(5, "Business name must be at least 5 characters").max(100, "Business name must be 100 characters or less"),
  serviceCategory: z.string().refine((c) => categoryNames.includes(c), "Choose a profession from the list"),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(250, "Description must be 250 characters or less"),
  location: locationSchema,
}

export const signInSchema = z.object({
  email: z.email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
})

export const signUpSchema = z.object({
  name: z.string().min(5, "Name is required").max(50, "Name must be 50 characters or less"),
  email: z.email("Please enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["user", "provider"]),
})

export const completeSignUpProviderSchema = z.object({
  userId: z.string().optional(),
  logoId: z.string().optional(), 
  logoUrl: z.url("Logo URL must be a valid URL").optional(),
  ...providerFields,
})

export const completeSignUpCustomerSchema = z.object({
  userId: z.string().optional(),
  interests: z.string().min(2, "Interests are required").max(255, "Interests must be 255 characters or less"),
  location: locationSchema,
})

export const logoInfoSchema = z.object({
  logoId: z.string(),
  logoUrl: z.url("Logo URL must be a valid URL"),
  userId: z.string().optional(),
})