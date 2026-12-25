import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { checkRateLimit } from "@/lib/rate-limit";

const orderItemSchema = z.object({
  productId: z.number().int().nonnegative(),
  slug: z.string().min(1),
  name_ar: z.string().min(1),
  name_fr: z.string().min(1),
  unit: z.enum(["kg", "piece"]),
  qty: z.number().positive(),
});

const orderSchema = z.object({
  name: z.string().trim().min(1).max(120),
  address: z.string().trim().min(1).max(500),
  note: z.string().trim().max(500).optional(),
  locale: z.enum(["ar", "fr"]),
  items: z.array(orderItemSchema).min(1).max(200),
});

export async function POST(request: Request) {
  try {
    const hdrs = await headers();
    const forwardedFor = hdrs.get("x-forwarded-for");
    const ip =
      forwardedFor?.split(",")[0]?.trim() || hdrs.get("x-real-ip") || "unknown";

    const rl = checkRateLimit(`order:${ip}`, 20, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "RATE_LIMIT" }, { status: 429 });
    }

    const json = await request.json();
    const parsed = orderSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "INVALID" }, { status: 400 });
    }

    const [created] = await db
      .insert(orders)
      .values({
        customer_name: parsed.data.name,
        address: parsed.data.address,
        note: parsed.data.note || null,
        items_json: JSON.stringify(parsed.data.items),
        locale: parsed.data.locale,
        status: "waiting",
      })
      .returning({ id: orders.id });

    return NextResponse.json({ ok: true, id: created?.id ?? null });
  } catch {
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
