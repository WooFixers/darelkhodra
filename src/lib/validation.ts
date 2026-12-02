import { z } from "zod";

export function normalizeMoroccanPhone(raw: string): string {
  return raw.replace(/[\s\-().]/g, "");
}

export const moroccanPhoneRegex = /^(?:0[5-7]\d{8}|\+212[5-7]\d{8})$/;

export const BUSINESS_TYPES = [
  "restaurant",
  "hotel",
  "riad",
  "cafe",
  "other",
] as const;

export const b2bSchema = z.object({
  business_name: z.string().trim().min(1, "required").max(120),
  contact_name: z.string().trim().max(120).optional(),
  phone: z
    .string()
    .trim()
    .transform(normalizeMoroccanPhone)
    .refine((val) => moroccanPhoneRegex.test(val), "invalidPhone"),
  business_type: z.enum(BUSINESS_TYPES),
  message: z.string().trim().min(1, "required").max(2000),
  locale: z.enum(["ar", "fr"]),
});
