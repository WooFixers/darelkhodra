import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import { getActiveCategories, getActiveProducts } from "@/db/queries";
import { MARRAKECH_AREAS, getBaseUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = getBaseUrl();
  const categories = await getActiveCategories();

  const lines: string[] = [
    `# ${siteConfig.name.fr} (${siteConfig.name.ar}) — Full Catalog`,
    "",
    `- City: ${siteConfig.city.fr} (${siteConfig.city.ar}), Morocco`,
    `- Hours: ${siteConfig.hours.fr}`,
    `- Phone / WhatsApp: ${siteConfig.phoneDisplay} (${siteConfig.phoneTel})`,
    `- Website: ${baseUrl}`,
    "",
    "## Categories & Products",
  ];

  for (const cat of categories) {
    const prods = await getActiveProducts(cat.id);
    lines.push("");
    lines.push(`### ${cat.name_fr} / ${cat.name_ar} (${baseUrl}/fr/c/${cat.slug})`);
    for (const p of prods) {
      lines.push(
        `- ${p.name_fr} / ${p.name_ar} (unit: ${p.unit}) — ${baseUrl}/fr/p/${p.slug}`
      );
    }
  }

  lines.push("");
  lines.push("## Marrakech Delivery Areas");
  for (const area of MARRAKECH_AREAS) {
    lines.push(
      `- ${area.name_fr} (${area.name_ar}) — ${baseUrl}/fr/livraison/${area.slug}`
    );
  }

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
