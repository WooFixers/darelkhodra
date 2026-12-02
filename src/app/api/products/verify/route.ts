import { NextResponse } from "next/server";
import { z } from "zod";
import { getProductsByIds } from "@/db/queries";

const bodySchema = z.object({
  ids: z.array(z.number().int().positive()).max(200),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ activeIds: [] }, { status: 400 });
    }
    const active = await getProductsByIds(parsed.data.ids);
    return NextResponse.json({
      activeIds: active.map((p) => p.id),
    });
  } catch {
    return NextResponse.json({ activeIds: [] }, { status: 500 });
  }
}
