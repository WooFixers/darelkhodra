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
  createCategoryAction,
  deleteCategoryAction,
  moveCategoryAction,
  toggleCategoryAction,
  updateCategoryAction,
} from "@/app/wfx-dash/actions";
import { ImageOrPlaceholder } from "@/components/ImageOrPlaceholder";
import { ImageUploadField } from "./ImageUploadField";

export type AdminCategory = {
  id: number;
  slug: string;
  name_ar: string;
  name_fr: string;
  image: string | null;
  position: number;
  is_active: boolean;
  productCount: number;
};

export function CategoriesAdmin({
  categories,
}: {
  categories: AdminCategory[];
}) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-brand-green-800 text-2xl font-extrabold">
          Catégories ({categories.length})
        </h1>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="bg-brand-green-600 hover:bg-brand-green-700 inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold text-white"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Ajouter une catégorie</span>
        </button>
      </div>

      {showAdd ? (
        <form
          action={async (fd) => {
            await createCategoryAction(fd);
            setShowAdd(false);
          }}
          className="border-brand-green-200 space-y-4 rounded-2xl border bg-white p-5 shadow-xs"
        >
          <h2 className="text-brand-green-800 text-base font-extrabold">
            Nouvelle catégorie
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-ink mb-1 block text-xs font-bold">
                Nom (Français) *
              </label>
              <input
                name="name_fr"
                required
                placeholder="Ex : Épices"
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
                placeholder="مثال: توابل"
                className="border-brand-green-200 bg-background min-h-11 w-full rounded-xl border px-3 text-sm"
              />
            </div>
          </div>
          <ImageUploadField inputId="new-cat-image" />
          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-brand-green-600 hover:bg-brand-green-700 min-h-11 rounded-xl px-5 text-sm font-bold text-white"
            >
              Enregistrer
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="border-brand-green-200 text-ink min-h-11 rounded-xl border px-4 text-sm font-bold"
            >
              Annuler
            </button>
          </div>
        </form>
      ) : null}

      <ul className="space-y-3">
        {categories.map((cat, idx) => (
          <li
            key={cat.id}
            className="border-brand-green-100 rounded-2xl border bg-white p-4 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="size-14 shrink-0">
                  <ImageOrPlaceholder
                    src={cat.image}
                    alt={cat.name_fr}
                    categorySlug={cat.slug}
                    sizes="56px"
                  />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-ink text-base font-extrabold">
                      {cat.name_fr}
                    </span>
                    <span className="text-ink/75 text-sm font-bold" dir="rtl">
                      {cat.name_ar}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                        cat.is_active
                          ? "bg-brand-green-100 text-brand-green-800"
                          : "bg-zinc-200 text-zinc-700"
                      }`}
                    >
                      {cat.is_active ? "Visible" : "Masquée"}
                    </span>
                  </div>
                  <p className="text-ink/60 text-xs">
                    /{cat.slug} · {cat.productCount} produit(s)
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <form action={moveCategoryAction}>
                  <input type="hidden" name="id" value={cat.id} />
                  <input type="hidden" name="direction" value="up" />
                  <button
                    type="submit"
                    disabled={idx === 0}
                    aria-label="Monter"
                    className="border-brand-green-200 bg-background text-ink inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border disabled:opacity-35"
                  >
                    <ArrowUp className="size-4" aria-hidden="true" />
                  </button>
                </form>
                <form action={moveCategoryAction}>
                  <input type="hidden" name="id" value={cat.id} />
                  <input type="hidden" name="direction" value="down" />
                  <button
                    type="submit"
                    disabled={idx === categories.length - 1}
                    aria-label="Descendre"
                    className="border-brand-green-200 bg-background text-ink inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border disabled:opacity-35"
                  >
                    <ArrowDown className="size-4" aria-hidden="true" />
                  </button>
                </form>

                <form action={toggleCategoryAction}>
                  <input type="hidden" name="id" value={cat.id} />
                  <button
                    type="submit"
                    className="border-brand-green-200 bg-background text-ink hover:bg-brand-green-50 inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold"
                  >
                    {cat.is_active ? (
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
                    setEditingId(editingId === cat.id ? null : cat.id)
                  }
                  className="border-brand-green-200 bg-background text-brand-green-800 hover:bg-brand-green-50 inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold"
                >
                  <Pencil className="size-4" aria-hidden="true" />
                  <span>Modifier</span>
                </button>

                {cat.productCount === 0 ? (
                  confirmDeleteId === cat.id ? (
                    <form
                      action={async (fd) => {
                        await deleteCategoryAction(fd);
                        setConfirmDeleteId(null);
                      }}
                      className="flex items-center gap-1"
                    >
                      <input type="hidden" name="id" value={cat.id} />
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
                      onClick={() => setConfirmDeleteId(cat.id)}
                      aria-label="Supprimer"
                      className="border-brand-red-200 text-brand-red-600 hover:bg-brand-red-50 inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  )
                ) : null}
              </div>
            </div>

            {editingId === cat.id ? (
              <form
                action={async (fd) => {
                  await updateCategoryAction(fd);
                  setEditingId(null);
                }}
                className="border-brand-green-100 mt-4 space-y-3 border-t pt-4"
              >
                <input type="hidden" name="id" value={cat.id} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-ink mb-1 block text-xs font-bold">
                      Nom (Français) *
                    </label>
                    <input
                      name="name_fr"
                      defaultValue={cat.name_fr}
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
                      defaultValue={cat.name_ar}
                      required
                      className="border-brand-green-200 bg-background min-h-11 w-full rounded-xl border px-3 text-sm"
                    />
                  </div>
                </div>
                <ImageUploadField
                  currentImage={cat.image}
                  inputId={`edit-cat-img-${cat.id}`}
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
        ))}
      </ul>
    </div>
  );
}
