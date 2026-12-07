import fs from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { db } from "./index";
import { categories, products } from "./schema";

const SEED_CATEGORIES = [
  { slug: "legumes", name_ar: "خضر", name_fr: "Légumes", position: 1 },
  { slug: "fruits", name_ar: "فواكه", name_fr: "Fruits", position: 2 },
  { slug: "volaille", name_ar: "دجاج", name_fr: "Poulet", position: 3 },
  { slug: "dinde", name_ar: "ديك رومي (بيبي)", name_fr: "Dinde", position: 4 },
  { slug: "miel", name_ar: "عسل", name_fr: "Miel", position: 5 },
  {
    slug: "olives-oeufs-khlii",
    name_ar: "زيتون، بيض وخليع",
    name_fr: "Olives, Œufs & Khlii",
    position: 6,
  },
] as const;

type CsvProduct = {
  slug: string;
  categorySlug: string;
  name_fr: string;
  name_ar: string;
  unit: "kg" | "piece";
};

function parseProductsCsv(csvPath: string): CsvProduct[] {
  const raw = fs.readFileSync(csvPath, "utf8");
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Skip header row: id,category,name_fr,name_ar,unit,...
  return lines.slice(1).map((line) => {
    const cols = line.split(",");
    const slug = cols[0]?.trim() ?? "";
    const categorySlug = cols[1]?.trim() ?? "";
    const name_fr = cols[2]?.trim() ?? "";
    const name_ar = cols[3]?.trim() ?? "";
    const rawUnit = cols[4]?.trim();
    const unit: "kg" | "piece" = rawUnit === "piece" ? "piece" : "kg";
    return { slug, categorySlug, name_fr, name_ar, unit };
  });
}

async function seed() {
  const csvPath = path.join(process.cwd(), "seed", "products.csv");
  const csvProducts = parseProductsCsv(csvPath);

  const categoryIds = new Map<string, number>();

  for (const cat of SEED_CATEGORIES) {
    let catImage: string | null = null;
    for (const ext of ["webp", "jpg", "png"]) {
      const p = path.join(
        process.cwd(),
        "public",
        "images",
        "categories",
        `${cat.slug}.${ext}`
      );
      if (fs.existsSync(p)) {
        catImage = `/images/categories/${cat.slug}.${ext}`;
        break;
      }
    }

    await db
      .insert(categories)
      .values({
        slug: cat.slug,
        name_ar: cat.name_ar,
        name_fr: cat.name_fr,
        position: cat.position,
        image: catImage,
        is_active: true,
      })
      .onConflictDoNothing({ target: categories.slug });

    const [row] = await db
      .select({ id: categories.id, image: categories.image })
      .from(categories)
      .where(eq(categories.slug, cat.slug))
      .limit(1);

    if (row) {
      if (!row.image && catImage) {
        await db
          .update(categories)
          .set({ image: catImage })
          .where(eq(categories.id, row.id));
      }
      categoryIds.set(cat.slug, row.id);
    }
  }

  const findProductImage = (slug: string): string | null => {
    for (const ext of ["webp", "jpg", "png"]) {
      const p = path.join(
        process.cwd(),
        "public",
        "images",
        "products",
        `${slug}.${ext}`
      );
      if (fs.existsSync(p)) {
        return `/images/products/${slug}.${ext}`;
      }
    }
    return null;
  };

  for (let i = 0; i < csvProducts.length; i++) {
    const prod = csvProducts[i];
    if (!prod.slug) continue;
    const categoryId = categoryIds.get(prod.categorySlug);
    if (!categoryId) continue;

    const prodImage = findProductImage(prod.slug);
    const step = prod.unit === "kg" ? 0.5 : 1;
    await db
      .insert(products)
      .values({
        category_id: categoryId,
        slug: prod.slug,
        name_ar: prod.name_ar,
        name_fr: prod.name_fr,
        unit: prod.unit,
        step,
        min_qty: step,
        image: prodImage,
        position: i + 1,
        is_active: true,
      })
      .onConflictDoNothing({ target: products.slug });

    if (prodImage) {
      const [existing] = await db
        .select({ id: products.id, image: products.image })
        .from(products)
        .where(eq(products.slug, prod.slug))
        .limit(1);
      if (existing && !existing.image) {
        await db
          .update(products)
          .set({ image: prodImage })
          .where(eq(products.id, existing.id));
      }
    }
  }

  console.log(`Seed completed (${csvProducts.length} products from CSV).`);
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
