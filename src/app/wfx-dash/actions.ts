"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  ORDER_STATUSES,
  b2bRequests,
  categories,
  orders,
  products,
} from "@/db/schema";
import {
  ADMIN_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  createAdminToken,
  requireAdmin,
  verifyAdminPassword,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { slugify } from "@/lib/slug";
import { saveUploadedImage } from "@/lib/storage";

function revalidatePublicCatalog() {
  revalidatePath("/ar", "layout");
  revalidatePath("/fr", "layout");
  revalidatePath("/ar");
  revalidatePath("/fr");
  revalidatePath("/ar/c/[category]", "page");
  revalidatePath("/fr/c/[category]", "page");
  revalidatePath("/ar/p/[slug]", "page");
  revalidatePath("/fr/p/[slug]", "page");
  revalidatePath("/sitemap.xml");
  revalidatePath("/wfx-dash", "layout");
}

export type LoginState = {
  error?: string;
};

export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const hdrs = await headers();
  const forwardedFor = hdrs.get("x-forwarded-for");
  const ip =
    forwardedFor?.split(",")[0]?.trim() || hdrs.get("x-real-ip") || "unknown";

  const rl = checkRateLimit(`admin-login:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return {
      error: "Trop de tentatives. Veuillez réessayer dans quelques minutes.",
    };
  }

  const password = String(formData.get("password") ?? "");
  if (!verifyAdminPassword(password)) {
    return { error: "Mot de passe incorrect." };
  }

  const token = await createAdminToken();
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  });

  redirect("/wfx-dash/categories");
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect("/wfx-dash/login");
}

const categorySchema = z.object({
  name_ar: z.string().trim().min(1),
  name_fr: z.string().trim().min(1),
  slug: z.string().trim().optional(),
});

export async function createCategoryAction(formData: FormData) {
  await requireAdmin();

  const parsed = categorySchema.safeParse({
    name_ar: formData.get("name_ar"),
    name_fr: formData.get("name_fr"),
    slug: formData.get("slug") || undefined,
  });
  if (!parsed.success) {
    throw new Error("Champs obligatoires manquants.");
  }

  const baseSlug =
    slugify(parsed.data.slug || parsed.data.name_fr) || "categorie";
  let finalSlug = baseSlug;
  const existing = await db
    .select({ id: categories.id })
    .from(categories)
    .where(eq(categories.slug, finalSlug))
    .limit(1);
  if (existing.length > 0) {
    finalSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
  }

  let imagePath: string | null = null;
  const file = formData.get("image");
  if (file instanceof File && file.size > 0) {
    imagePath = await saveUploadedImage(file, "categories", finalSlug);
  }

  const allCats = await db
    .select({ position: categories.position })
    .from(categories)
    .orderBy(desc(categories.position))
    .limit(1);
  const nextPos = (allCats[0]?.position ?? 0) + 1;

  await db.insert(categories).values({
    slug: finalSlug,
    name_ar: parsed.data.name_ar,
    name_fr: parsed.data.name_fr,
    image: imagePath,
    position: nextPos,
    is_active: true,
  });

  revalidatePublicCatalog();
}

export async function updateCategoryAction(formData: FormData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  const parsed = categorySchema.safeParse({
    name_ar: formData.get("name_ar"),
    name_fr: formData.get("name_fr"),
  });
  if (!id || !parsed.success) {
    throw new Error("Données invalides.");
  }

  const [current] = await db
    .select()
    .from(categories)
    .where(eq(categories.id, id))
    .limit(1);
  if (!current) return;

  let imagePath = current.image;
  if (formData.get("remove_image") === "1") {
    imagePath = null;
  }
  const file = formData.get("image");
  if (file instanceof File && file.size > 0) {
    imagePath = await saveUploadedImage(file, "categories", current.slug);
  }

  await db
    .update(categories)
    .set({
      name_ar: parsed.data.name_ar,
      name_fr: parsed.data.name_fr,
      image: imagePath,
      updated_at: new Date(),
    })
    .where(eq(categories.id, id));

  revalidatePublicCatalog();
}

export async function toggleCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) return;

  const [cat] = await db
    .select()
    .from(categories)
    .where(eq(categories.id, id))
    .limit(1);
  if (!cat) return;

  await db
    .update(categories)
    .set({ is_active: !cat.is_active, updated_at: new Date() })
    .where(eq(categories.id, id));

  revalidatePublicCatalog();
}

export async function moveCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const direction = String(formData.get("direction") ?? "");
  if (!id || (direction !== "up" && direction !== "down")) return;

  const list = await db
    .select()
    .from(categories)
    .orderBy(asc(categories.position), asc(categories.id));

  const idx = list.findIndex((c) => c.id === id);
  const swapIdx = direction === "up" ? idx - 1 : idx + 1;
  if (idx < 0 || swapIdx < 0 || swapIdx >= list.length) return;

  const current = list[idx];
  const target = list[swapIdx];

  await db
    .update(categories)
    .set({ position: target.position })
    .where(eq(categories.id, current.id));
  await db
    .update(categories)
    .set({ position: current.position })
    .where(eq(categories.id, target.id));

  revalidatePublicCatalog();
}

export async function deleteCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) return;

  const prods = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.category_id, id))
    .limit(1);

  if (prods.length > 0) {
    throw new Error("CATEGORY_NOT_EMPTY");
  }

  await db.delete(categories).where(eq(categories.id, id));
  revalidatePublicCatalog();
}

const productSchema = z.object({
  category_id: z.coerce.number().int().positive(),
  name_ar: z.string().trim().min(1),
  name_fr: z.string().trim().min(1),
  slug: z.string().trim().optional(),
  unit: z.enum(["kg", "piece"]),
  step: z.coerce.number().positive(),
  min_qty: z.coerce.number().positive(),
});

export async function createProductAction(formData: FormData) {
  await requireAdmin();

  const parsed = productSchema.safeParse({
    category_id: formData.get("category_id"),
    name_ar: formData.get("name_ar"),
    name_fr: formData.get("name_fr"),
    slug: formData.get("slug") || undefined,
    unit: formData.get("unit"),
    step: formData.get("step"),
    min_qty: formData.get("min_qty"),
  });
  if (!parsed.success) {
    throw new Error("Données produit invalides.");
  }

  const baseSlug =
    slugify(parsed.data.slug || parsed.data.name_fr) || "produit";
  let finalSlug = baseSlug;
  const existing = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.slug, finalSlug))
    .limit(1);
  if (existing.length > 0) {
    finalSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
  }

  let imagePath: string | null = null;
  const file = formData.get("image");
  if (file instanceof File && file.size > 0) {
    imagePath = await saveUploadedImage(file, "products", finalSlug);
  }

  const lastProd = await db
    .select({ position: products.position })
    .from(products)
    .orderBy(desc(products.position))
    .limit(1);
  const nextPos = (lastProd[0]?.position ?? 0) + 1;

  await db.insert(products).values({
    category_id: parsed.data.category_id,
    slug: finalSlug,
    name_ar: parsed.data.name_ar,
    name_fr: parsed.data.name_fr,
    unit: parsed.data.unit,
    step: parsed.data.step,
    min_qty: parsed.data.min_qty,
    image: imagePath,
    position: nextPos,
    is_active: true,
  });

  revalidatePublicCatalog();
}

export async function updateProductAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const parsed = productSchema.safeParse({
    category_id: formData.get("category_id"),
    name_ar: formData.get("name_ar"),
    name_fr: formData.get("name_fr"),
    slug: formData.get("slug") || undefined,
    unit: formData.get("unit"),
    step: formData.get("step"),
    min_qty: formData.get("min_qty"),
  });
  if (!id || !parsed.success) {
    throw new Error("Données produit invalides.");
  }

  const [current] = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);
  if (!current) return;

  const finalSlug = slugify(parsed.data.slug || current.slug) || current.slug;

  let imagePath = current.image;
  if (formData.get("remove_image") === "1") {
    imagePath = null;
  }
  const file = formData.get("image");
  if (file instanceof File && file.size > 0) {
    imagePath = await saveUploadedImage(file, "products", finalSlug);
  }

  await db
    .update(products)
    .set({
      category_id: parsed.data.category_id,
      slug: finalSlug,
      name_ar: parsed.data.name_ar,
      name_fr: parsed.data.name_fr,
      unit: parsed.data.unit,
      step: parsed.data.step,
      min_qty: parsed.data.min_qty,
      image: imagePath,
      updated_at: new Date(),
    })
    .where(eq(products.id, id));

  revalidatePublicCatalog();
}

export async function toggleProductAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) return;

  const [prod] = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);
  if (!prod) return;

  await db
    .update(products)
    .set({ is_active: !prod.is_active, updated_at: new Date() })
    .where(eq(products.id, id));

  revalidatePublicCatalog();
}

export async function moveProductAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const direction = String(formData.get("direction") ?? "");
  if (!id || (direction !== "up" && direction !== "down")) return;

  const [prod] = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);
  if (!prod) return;

  const list = await db
    .select()
    .from(products)
    .where(eq(products.category_id, prod.category_id))
    .orderBy(asc(products.position), asc(products.id));

  const idx = list.findIndex((p) => p.id === id);
  const swapIdx = direction === "up" ? idx - 1 : idx + 1;
  if (idx < 0 || swapIdx < 0 || swapIdx >= list.length) return;

  const current = list[idx];
  const target = list[swapIdx];

  await db
    .update(products)
    .set({ position: target.position })
    .where(eq(products.id, current.id));
  await db
    .update(products)
    .set({ position: current.position })
    .where(eq(products.id, target.id));

  revalidatePublicCatalog();
}

export async function deleteProductAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) return;

  await db.delete(products).where(eq(products.id, id));
  revalidatePublicCatalog();
}

export async function toggleB2bHandledAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) return;

  const [req] = await db
    .select()
    .from(b2bRequests)
    .where(eq(b2bRequests.id, id))
    .limit(1);
  if (!req) return;

  await db
    .update(b2bRequests)
    .set({ handled: !req.handled })
    .where(eq(b2bRequests.id, id));

  revalidatePath("/wfx-dash/requests");
}

export async function updateOrderStatusAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "");

  if (
    !id ||
    !ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number])
  ) {
    return;
  }

  await db
    .update(orders)
    .set({
      status: status as (typeof ORDER_STATUSES)[number],
      updated_at: new Date(),
    })
    .where(eq(orders.id, id));

  revalidatePath("/wfx-dash/orders");
}
