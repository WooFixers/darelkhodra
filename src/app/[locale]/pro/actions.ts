"use server";

import { headers } from "next/headers";
import { db } from "@/db";
import { b2bRequests } from "@/db/schema";
import { checkRateLimit } from "@/lib/rate-limit";
import { b2bSchema } from "@/lib/validation";
import { sendB2bNotificationEmail } from "@/lib/brevo";

export type B2bActionState = {
  status: "idle" | "success" | "error";
  fieldErrors?: Partial<
    Record<"business_name" | "phone" | "business_type" | "message", string>
  >;
  errorKey?: "generic" | "rateLimit";
};

export async function submitB2bRequest(
  _prevState: B2bActionState,
  formData: FormData
): Promise<B2bActionState> {
  // Honeypot: silently drop bots
  const honeypot = formData.get("website");
  if (typeof honeypot === "string" && honeypot.trim().length > 0) {
    return { status: "success" };
  }

  const hdrs = await headers();
  const forwardedFor = hdrs.get("x-forwarded-for");
  const ip =
    forwardedFor?.split(",")[0]?.trim() || hdrs.get("x-real-ip") || "unknown";

  const rl = checkRateLimit(`b2b:${ip}`, 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return { status: "error", errorKey: "rateLimit" };
  }

  const parsed = b2bSchema.safeParse({
    business_name: formData.get("business_name"),
    contact_name: formData.get("contact_name") || undefined,
    phone: formData.get("phone"),
    business_type: formData.get("business_type"),
    message: formData.get("message"),
    locale: formData.get("locale"),
  });

  if (!parsed.success) {
    const fieldErrors: B2bActionState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (
        key === "business_name" ||
        key === "phone" ||
        key === "business_type" ||
        key === "message"
      ) {
        fieldErrors[key] = issue.message;
      }
    }
    return { status: "error", fieldErrors };
  }

  try {
    await db.insert(b2bRequests).values({
      business_name: parsed.data.business_name,
      contact_name: parsed.data.contact_name || null,
      phone: parsed.data.phone,
      business_type: parsed.data.business_type,
      message: parsed.data.message,
      locale: parsed.data.locale,
      handled: false,
    });

    await sendB2bNotificationEmail({
      businessName: parsed.data.business_name,
      contactName: parsed.data.contact_name,
      phone: parsed.data.phone,
      businessType: parsed.data.business_type,
      message: parsed.data.message,
      locale: parsed.data.locale,
    });

    return { status: "success" };
  } catch {
    return { status: "error", errorKey: "generic" };
  }
}
