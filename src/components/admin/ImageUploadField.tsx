"use client";

import { useState } from "react";
import { ImagePlus, X } from "lucide-react";

type ImageUploadFieldProps = {
  currentImage?: string | null;
  inputId: string;
};

export function ImageUploadField({
  currentImage,
  inputId,
}: ImageUploadFieldProps) {
  const [preview, setPreview] = useState<string | null>(currentImage ?? null);
  const [removed, setRemoved] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRemoved(false);
    setPreview(URL.createObjectURL(file));
  };

  const handleRemove = () => {
    setPreview(null);
    setRemoved(true);
  };

  return (
    <div className="space-y-2">
      <input type="hidden" name="remove_image" value={removed ? "1" : "0"} />

      <div className="flex flex-wrap items-center gap-3">
        {preview ? (
          <div className="border-brand-green-200 relative size-16 overflow-hidden rounded-xl border bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Aperçu"
              className="size-full object-cover"
            />
            <button
              type="button"
              onClick={handleRemove}
              aria-label="Supprimer l'image"
              className="bg-brand-red-600 absolute end-0.5 top-0.5 flex size-6 items-center justify-center rounded-full text-white shadow-xs"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <label
          htmlFor={inputId}
          className="border-brand-green-200 bg-background text-brand-green-800 hover:bg-brand-green-50 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold"
        >
          <ImagePlus className="size-4" aria-hidden="true" />
          <span>{preview ? "Changer l'image" : "Choisir une image"}</span>
        </label>
        <input
          id={inputId}
          name="image"
          type="file"
          accept="image/webp,image/jpeg,image/png"
          onChange={handleFileChange}
          className="sr-only"
        />
      </div>
      <p className="text-ink/65 text-xs">
        WebP, JPG ou PNG (max 2 Mo, idéalement 1:1 ≤ 300 Ko)
      </p>
    </div>
  );
}
