import { desc } from "drizzle-orm";
import { Check, Phone } from "lucide-react";
import { db } from "@/db";
import { b2bRequests } from "@/db/schema";
import { toggleB2bHandledAction } from "@/app/wfx-dash/actions";

export const dynamic = "force-dynamic";

export default async function AdminRequestsPage() {
  const rows = await db
    .select()
    .from(b2bRequests)
    .orderBy(desc(b2bRequests.created_at), desc(b2bRequests.id));

  return (
    <div className="space-y-6">
      <h1 className="text-brand-green-800 text-2xl font-extrabold">
        Demandes B2B ({rows.length})
      </h1>

      {rows.length === 0 ? (
        <p className="border-brand-green-100 text-ink/70 rounded-2xl border bg-white p-6 text-center text-sm font-semibold">
          Aucune demande professionnelle pour le moment.
        </p>
      ) : (
        <ul className="space-y-3">
          {rows.map((req) => (
            <li
              key={req.id}
              className={`rounded-2xl border p-4 shadow-xs ${
                req.handled
                  ? "border-zinc-200 bg-white/70"
                  : "border-brand-green-200 bg-white"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-ink text-base font-extrabold">
                      {req.business_name}
                    </h2>
                    <span className="bg-brand-green-50 text-brand-green-800 rounded-full px-2.5 py-0.5 text-xs font-bold">
                      {req.business_type}
                    </span>
                    <span className="text-ink/70 rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-semibold">
                      {req.locale.toUpperCase()}
                    </span>
                    {req.handled ? (
                      <span className="bg-brand-green-100 text-brand-green-800 rounded-full px-2.5 py-0.5 text-xs font-bold">
                        Traité
                      </span>
                    ) : (
                      <span className="bg-brand-red-100 text-brand-red-800 rounded-full px-2.5 py-0.5 text-xs font-bold">
                        Nouveau
                      </span>
                    )}
                  </div>

                  {req.contact_name ? (
                    <p className="text-ink/70 text-xs font-semibold">
                      Contact : {req.contact_name}
                    </p>
                  ) : null}

                  <p className="text-ink/90 pt-1 text-sm">{req.message}</p>

                  <p className="text-ink/55 text-xs">
                    {new Date(req.created_at).toLocaleString("fr-FR")}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`tel:${req.phone}`}
                    className="border-brand-green-200 bg-brand-green-50 text-brand-green-800 inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 text-sm font-bold"
                  >
                    <Phone className="size-4" aria-hidden="true" />
                    <span dir="ltr">{req.phone}</span>
                  </a>

                  <form action={toggleB2bHandledAction}>
                    <input type="hidden" name="id" value={req.id} />
                    <button
                      type="submit"
                      className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold ${
                        req.handled
                          ? "text-ink border border-zinc-300 bg-white"
                          : "bg-brand-green-600 hover:bg-brand-green-700 text-white"
                      }`}
                    >
                      <Check className="size-4" aria-hidden="true" />
                      <span>
                        {req.handled ? "Marquer non traité" : "Marquer traité"}
                      </span>
                    </button>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
