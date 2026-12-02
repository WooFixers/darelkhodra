"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import {
  createProductAction,
  deleteProductAction,
  moveProductAction,
  toggleProductAction,
  updateProductAction,
} from "@/app/wfx-dash/actions";
import { ImageOrPlaceholder } from "@/components/ImageOrPlaceholder";
import { slugify } from "@/lib/slug";
import { ImageUploadField } from "./ImageUploadField";

export type AdminProduct = {
  id: number;
  category_id: number;
  slug: string;
  name_ar: string;
  name_fr: string;
  unit: "kg" | "piece";
  step: number;
  min_qty: number;
  image: string | null;
  position: number;
  is_active: boolean;
};

type CategoryOption = {
  id: number;
  slug: string;
  name_fr: string;
};

export function ProductsAdmin({
  products,
  categories,
}: {
  products: AdminProduct[];
  categories: CategoryOption[];
}) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | "all">(
    "all"
  );
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [newNameFr, setNewNameFr] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newUnit, setNewUnit] = useState<"kg" | "piece">("kg");

  const catMap = new Map(categories.map((c) => [c.id, c]));
  const filtered =
    selectedCategoryId === "all"
      ? products
      : products.filter((p) => p.category_id === selectedCategoryId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-brand-green-800 text-2xl font-extrabold">
          Produits ({filtered.length})
        </h1>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="bg-brand-green-600 hover:bg-brand-green-700 inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold text-white"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Ajouter un produit</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategoryId("all")}
          className={`min-h-11 rounded-xl px-4 text-sm font-bold transition-colors ${
            selectedCategoryId === "all"
              ? "bg-brand-green-600 text-white"
              : "border-brand-green-200 text-ink border bg-white"
          }`}
        >
          Tous
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategoryId(cat.id)}
            className={`min-h-11 rounded-xl px-4 text-sm font-bold transition-colors ${
              selectedCategoryId === cat.id
                ? "bg-brand-green-600 text-white"
                : "border-brand-green-200 text-ink border bg-white"
            }`}
          >
            {cat.name_fr}
          </button>
        ))}
      </div>

      {showAdd ? (
        <form
          action={async (fd) => {
            await createProductAction(fd);
            setShowAdd(false);
            setNewNameFr("");
            setNewSlug("");
          }}
          className="border-brand-green-200 space-y-4 rounded-2xl border bg-white p-5 shadow-xs"
        >
          <h2 className="text-brand-green-800 text-base font-extrabold">
            Nouveau produit
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-ink mb-1 block text-xs font-bold">
                Nom (Français) *
              </label>
              <input
                name="name_fr"
                required
                value={newNameFr}
                onChange={(e) => {
                  setNewNameFr(e.target.value);
                  setNewSlug(slugify(e.target.value));
                }}
                placeholder="Ex : Avocat"
                className="border-brand-green-200 bg-background min-h-11 w-full rounded-xl border px-3 text-sm"
              />
            </div>
            <div>
              <label className="text-ink mb-1 block text-xs font-bold">
                Nom (Arabe) *
              </label>
              <input
                name="name_ar"
                dir="rtl"
                required
                placeholder="مثال: أفوكادو"
                className="border-brand-green-200 bg-background min-h-11 w-full rounded-xl border px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="text-ink mb-1 block text-xs font-bold">
                Catégorie *
              </label>
              <select
                name="category_id"
                defaultValue={
                  selectedCategoryId !== "all"
                    ? selectedCategoryId
                    : categories[0]?.id
                }
                className="border-brand-green-200 bg-background min-h-11 w-full rounded-xl border px-3 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name_fr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-ink mb-1 block text-xs font-bold">
                Unité *
              </label>
              <select
                name="unit"
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value as "kg" | "piece")}
                className="border-brand-green-200 bg-background min-h-11 w-full rounded-xl border px-3 text-sm"
              >
                <option value="kg">kg</option>
                <option value="piece">pièce</option>
              </select>
            </div>

            <div>
              <label className="text-ink mb-1 block text-xs font-bold">
                Slug (URL / image)
              </label>
              <input
                name="slug"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                className="border-brand-green-200 bg-background min-h-11 w-full rounded-xl border px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-ink mb-1 block text-xs font-bold">
                Pas (step) *
              </label>
              <input
                name="step"
                type="number"
                step="0.1"
                min="0.1"
                key={`step-${newUnit}`}
                defaultValue={newUnit === "kg" ? 0.5 : 1}
                required
                className="border-brand-green-200 bg-background min-h-11 w-full rounded-xl border px-3 text-sm"
              />
            </div>
            <div>
              <label className="text-ink mb-1 block text-xs font-bold">
                Minimum *
              </label>
              <input
                name="min_qty"
                type="number"
                step="0.1"
                min="0.1"
                key={`min-${newUnit}`}
                defaultValue={newUnit === "kg" ? 0.5 : 1}
                required
                className="border-brand-green-200 bg-background min-h-11 w-full rounded-xl border px-3 text-sm"
              />
            </div>
          </div>

          <ImageUploadField inputId="new-prod-image" />

          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-brand-green-600 min-h-11 rounded-xl px-5 text-sm font-bold text-white"
            >
              Enregistrer
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="border-brand-green-200 min-h-11 rounded-xl border px-4 text-sm font-bold"
            >
              Annuler
            </button>
          </div>
        </form>
      ) : null}

      <ul className="space-y-3">
        {filtered.map((prod) => {
          const cat = catMap.get(prod.category_id);
          return (
            <li
              key={prod.id}
              className="border-brand-green-100 rounded-2xl border bg-white p-4 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="size-14 shrink-0">
                    <ImageOrPlaceholder
                      src={prod.image}
                      alt={prod.name_fr}
                      categorySlug={cat?.slug}
                      sizes="56px"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-ink text-base font-extrabold">
                        {prod.name_fr}
                      </span>
                      <span className="text-ink/75 text-sm font-bold" dir="rtl">
                        {prod.name_ar}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                          prod.is_active
                            ? "bg-brand-green-100 text-brand-green-800"
                            : "bg-zinc-200 text-zinc-700"
                        }`}
                      >
                        {prod.is_active ? "Visible" : "Masqué"}
                      </span>
                    </div>
                    <p className="text-ink/60 text-xs">
                      {cat?.name_fr} · {prod.unit} (pas {prod.step}, min{" "}
                      {prod.min_qty}) · {prod.slug}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <form action={moveProductAction}>
                    <input type="hidden" name="id" value={prod.id} />
                    <input type="hidden" name="direction" value="up" />
                    <button
                      type="submit"
                      aria-label="Monter"
                      className="border-brand-green-200 bg-background text-ink inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border"
                    >
                      <ArrowUp className="size-4" aria-hidden="true" />
                    </button>
                  </form>
                  <form action={moveProductAction}>
                    <input type="hidden" name="id" value={prod.id} />
                    <input type="hidden" name="direction" value="down" />
                    <button
                      type="submit"
                      aria-label="Descendre"
                      className="border-brand-green-200 bg-background text-ink inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border"
                    >
                      <ArrowDown className="size-4" aria-hidden="true" />
                    </button>
                  </form>

                  <form action={toggleProductAction}>
                    <input type="hidden" name="id" value={prod.id} />
                    <button
                      type="submit"
                      className="border-brand-green-200 bg-background text-ink hover:bg-brand-green-50 inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold"
                    >
                      {prod.is_active ? (
                        <>
                          <EyeOff className="size-4" aria-hidden="true" />
                          <span>Masquer</span>
                        </>
                      ) : (
                        <>
                          <Eye className="size-4" aria-hidden="true" />
                          <span>Afficher</span>
                        </>
                      )}
                    </button>
                  </form>

                  <button
                    type="button"
                    onClick={() =>
                      setEditingId(editingId === prod.id ? null : prod.id)
                    }
                    className="border-brand-green-200 bg-background text-brand-green-800 hover:bg-brand-green-50 inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold"
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                    <span>Modifier</span>
                  </button>

                  {confirmDeleteId === prod.id ? (
                    <form
                      action={async (fd) => {
                        await deleteProductAction(fd);
                        setConfirmDeleteId(null);
                      }}
                      className="flex items-center gap-1"
                    >
                      <input type="hidden" name="id" value={prod.id} />
                      <button
                        type="submit"
                        className="bg-brand-red-600 min-h-11 rounded-xl px-3 text-xs font-bold text-white"
                      >
                        Confirmer
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-11 rounded-xl border border-zinc-200 px-3 text-xs font-bold"
                      >
                        Non
                      </button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(prod.id)}
                      aria-label="Supprimer"
                      className="border-brand-red-200 text-brand-red-600 hover:bg-brand-red-50 inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {editingId === prod.id ? (
                <form
                  action={async (fd) => {
                    await updateProductAction(fd);
                    setEditingId(null);
                  }}
                  className="border-brand-green-100 mt-4 space-y-3 border-t pt-4"
                >
                  <input type="hidden" name="id" value={prod.id} />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-ink mb-1 block text-xs font-bold">
                        Nom (Français) *
                      </label>
                      <input
                        name="name_fr"
                        defaultValue={prod.name_fr}
                        required
                        className="border-brand-green-200 bg-background min-h-11 w-full rounded-xl border px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-ink mb-1 block text-xs font-bold">
                        Nom (Arabe) *
                      </label>
                      <input
                        name="name_ar"
                        dir="rtl"
                        defaultValue={prod.name_ar}
                        required
                        className="border-brand-green-200 bg-background min-h-11 w-full rounded-xl border px-3 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="text-ink mb-1 block text-xs font-bold">
                        Catégorie *
                      </label>
                      <select
                        name="category_id"
                        defaultValue={prod.category_id}
                        className="border-brand-green-200 bg-background min-h-11 w-full rounded-xl border px-3 text-sm"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name_fr}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-ink mb-1 block text-xs font-bold">
                        Unité *
                      </label>
                      <select
                        name="unit"
                        defaultValue={prod.unit}
                        className="border-brand-green-200 bg-background min-h-11 w-full rounded-xl border px-3 text-sm"
                      >
                        <option value="kg">kg</option>
                        <option value="piece">pièce</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-ink mb-1 block text-xs font-bold">
                        Slug
                      </label>
                      <input
                        name="slug"
                        defaultValue={prod.slug}
                        className="border-brand-green-200 bg-background min-h-11 w-full rounded-xl border px-3 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-ink mb-1 block text-xs font-bold">
                        Pas (step) *
                      </label>
                      <input
                        name="step"
                        type="number"
                        step="0.1"
                        min="0.1"
                        defaultValue={prod.step}
                        required
                        className="border-brand-green-200 bg-background min-h-11 w-full rounded-xl border px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-ink mb-1 block text-xs font-bold">
                        Minimum *
                      </label>
                      <input
                        name="min_qty"
                        type="number"
                        step="0.1"
                        min="0.1"
                        defaultValue={prod.min_qty}
                        required
                        className="border-brand-green-200 bg-background min-h-11 w-full rounded-xl border px-3 text-sm"
                      />
                    </div>
                  </div>

                  <ImageUploadField
                    currentImage={prod.image}
                    inputId={`edit-prod-img-${prod.id}`}
                  />

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="bg-brand-green-600 min-h-11 rounded-xl px-5 text-sm font-bold text-white"
                    >
                      Enregistrer
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="border-brand-green-200 min-h-11 rounded-xl border px-4 text-sm font-bold"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
