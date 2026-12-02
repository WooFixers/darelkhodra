import { asc, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { CategoriesAdmin } from "@/components/admin/CategoriesAdmin";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const rows = await db
    .select({
      id: categories.id,
      slug: categories.slug,
      name_ar: categories.name_ar,
      name_fr: categories.name_fr,
      image: categories.image,
      position: categories.position,
      is_active: categories.is_active,
      productCount: count(products.id),
    })
    .from(categories)
    .leftJoin(products, eq(products.category_id, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.position), asc(categories.id));

  return <CategoriesAdmin categories={rows} />;
}
