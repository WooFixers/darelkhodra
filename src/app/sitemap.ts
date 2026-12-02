import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import {
  getActiveCategories,
  getAllActiveProductsWithCategory,
} from "@/db/queries";
import { MARRAKECH_AREAS, getBaseUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl();
  const staticPaths = ["", "/pro", "/about"];

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of siteConfig.locales) {
    for (const p of staticPaths) {
      entries.push({
        url: `${baseUrl}/${locale}${p}`,
        lastModified: new Date(),
        alternates: {
          languages: {
            ar: `${baseUrl}/ar${p}`,
            fr: `${baseUrl}/fr${p}`,
          },
        },
      });
    }

    for (const area of MARRAKECH_AREAS) {
      const p = `/livraison/${area.slug}`;
      entries.push({
        url: `${baseUrl}/${locale}${p}`,
        lastModified: new Date(),
        alternates: {
          languages: {
            ar: `${baseUrl}/ar${p}`,
            fr: `${baseUrl}/fr${p}`,
          },
        },
      });
    }
  }

  try {
    const [categories, activeProducts] = await Promise.all([
      getActiveCategories(),
      getAllActiveProductsWithCategory(),
    ]);

    for (const cat of categories) {
      for (const locale of siteConfig.locales) {
        const p = `/c/${cat.slug}`;
        entries.push({
          url: `${baseUrl}/${locale}${p}`,
          lastModified: cat.updated_at,
          alternates: {
            languages: {
              ar: `${baseUrl}/ar${p}`,
              fr: `${baseUrl}/fr${p}`,
            },
          },
        });
      }
    }

    for (const prod of activeProducts) {
      for (const locale of siteConfig.locales) {
        const p = `/p/${prod.slug}`;
        entries.push({
          url: `${baseUrl}/${locale}${p}`,
          lastModified: prod.updated_at,
          alternates: {
            languages: {
              ar: `${baseUrl}/ar${p}`,
              fr: `${baseUrl}/fr${p}`,
            },
          },
        });
      }
    }
  } catch {
    // DB unavailable during static analysis
  }

  return entries;
}
