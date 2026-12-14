import { z } from "zod";

export const ServiceFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  price: z
    .number({ error: "Enter a price" })
    .int("Price must be a positive whole number")
    .positive("Price must be a positive whole number"),
});

export type ServiceFormValues = z.infer<typeof ServiceFormSchema>;
