import { asc } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { ProductsAdmin } from "@/components/admin/ProductsAdmin";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [cats, prods] = await Promise.all([
    db
      .select({
        id: categories.id,
        slug: categories.slug,
        name_fr: categories.name_fr,
      })
      .from(categories)
      .orderBy(asc(categories.position), asc(categories.id)),
    db
      .select()
      .from(products)
      .orderBy(asc(products.position), asc(products.id)),
  ]);

  return <ProductsAdmin products={prods} categories={cats} />;
}
