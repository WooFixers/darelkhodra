import { and, asc, eq, inArray, ne } from "drizzle-orm";
import { db } from "./index";
import { categories, products } from "./schema";

export async function getActiveCategories() {
  return db
    .select()
    .from(categories)
    .where(eq(categories.is_active, true))
    .orderBy(asc(categories.position), asc(categories.id));
}

export async function getCategoryBySlug(slug: string) {
  const rows = await db
    .select()
    .from(categories)
    .where(and(eq(categories.slug, slug), eq(categories.is_active, true)))
    .limit(1);
  return rows[0] ?? null;
}

export async function getActiveProducts(categoryId: number) {
  return db
    .select()
    .from(products)
    .where(
      and(eq(products.category_id, categoryId), eq(products.is_active, true))
    )
    .orderBy(asc(products.position), asc(products.id));
}

export async function getProductsByIds(ids: number[]) {
  if (ids.length === 0) return [];
  return db
    .select()
    .from(products)
    .where(and(inArray(products.id, ids), eq(products.is_active, true)));
}

export async function getAllActiveProductsWithCategory() {
  return db
    .select({
      slug: products.slug,
      updated_at: products.updated_at,
      categorySlug: categories.slug,
    })
    .from(products)
    .innerJoin(categories, eq(products.category_id, categories.id))
    .where(and(eq(products.is_active, true), eq(categories.is_active, true)))
    .orderBy(asc(products.position), asc(products.id));
}

export async function getProductBySlug(slug: string) {
  const rows = await db
    .select({
      product: products,
      category: categories,
    })
    .from(products)
    .innerJoin(categories, eq(products.category_id, categories.id))
    .where(
      and(
        eq(products.slug, slug),
        eq(products.is_active, true),
        eq(categories.is_active, true)
      )
    )
    .limit(1);
  return rows[0] ?? null;
}

export async function getRelatedProducts(
  categoryId: number,
  excludeProductId: number,
  limitCount = 4
) {
  return db
    .select()
    .from(products)
    .where(
      and(
        eq(products.category_id, categoryId),
        eq(products.is_active, true),
        ne(products.id, excludeProductId)
      )
    )
    .orderBy(asc(products.position), asc(products.id))
    .limit(limitCount);
}
