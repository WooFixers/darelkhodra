import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Cairo } from "next/font/google";
import { ExternalLink, LogOut } from "lucide-react";
import { isAdminAuthenticated } from "@/lib/auth";
import { logoutAction } from "./actions";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Admin — Dar El Khodra",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const authed = await isAdminAuthenticated();

  return (
    <html
      lang="fr"
      dir="ltr"
      className={`${cairo.variable} h-full antialiased`}
    >
      <body className="bg-background text-ink flex min-h-full flex-col font-sans">
        {authed ? (
          <header className="border-brand-green-100 sticky top-0 z-40 border-b bg-white">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/wfx-dash/categories"
                  className="bg-brand-green-50 text-brand-green-800 hover:bg-brand-green-100 inline-flex min-h-11 items-center rounded-xl px-3.5 text-sm font-bold"
                >
                  Catégories
                </Link>
                <Link
                  href="/wfx-dash/products"
                  className="bg-brand-green-50 text-brand-green-800 hover:bg-brand-green-100 inline-flex min-h-11 items-center rounded-xl px-3.5 text-sm font-bold"
                >
                  Produits
                </Link>
                <Link
                  href="/wfx-dash/orders"
                  className="bg-brand-green-50 text-brand-green-800 hover:bg-brand-green-100 inline-flex min-h-11 items-center rounded-xl px-3.5 text-sm font-bold"
                >
                  Commandes
                </Link>
                <Link
                  href="/wfx-dash/requests"
                  className="bg-brand-green-50 text-brand-green-800 hover:bg-brand-green-100 inline-flex min-h-11 items-center rounded-xl px-3.5 text-sm font-bold"
                >
                  Demandes B2B
                </Link>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href="/fr"
                  target="_blank"
                  className="border-brand-green-200 text-ink hover:bg-brand-green-50 inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-sm font-semibold"
                >
                  <ExternalLink className="size-4" aria-hidden="true" />
                  <span>Voir le site</span>
                </Link>
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="bg-brand-red-600 hover:bg-brand-red-700 inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 text-sm font-bold text-white"
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    <span>Déconnexion</span>
                  </button>
                </form>
              </div>
            </div>
          </header>
        ) : null}

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
          {children}
        </main>
      </body>
    </html>
  );
}
