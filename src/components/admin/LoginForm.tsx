"use client";

import { useActionState } from "react";
import { Lock } from "lucide-react";
import { loginAction, type LoginState } from "@/app/wfx-dash/actions";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState
  );

  return (
    <form
      action={formAction}
      className="border-brand-green-100 mx-auto mt-12 max-w-sm space-y-4 rounded-3xl border bg-white p-6 shadow-xs"
    >
      <div className="flex items-center gap-2.5">
        <div className="bg-brand-green-600 flex size-10 items-center justify-center rounded-xl text-white">
          <Lock className="size-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-brand-green-800 text-xl font-extrabold">
            Admin Dar El Khodra
          </h1>
          <p className="text-ink/70 text-xs">Espace propriétaire</p>
        </div>
      </div>

      {state.error ? (
        <div className="border-brand-red-200 bg-brand-red-50 text-brand-red-800 rounded-xl border p-3 text-sm font-semibold">
          {state.error}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label
          htmlFor="admin-password"
          className="text-ink block text-sm font-bold"
        >
          Mot de passe
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          required
          autoFocus
          className="border-brand-green-200 bg-background text-ink focus:border-brand-green-600 min-h-11 w-full rounded-xl border px-3.5 text-base focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="bg-brand-green-600 hover:bg-brand-green-700 inline-flex min-h-12 w-full items-center justify-center rounded-xl px-5 text-base font-extrabold text-white disabled:opacity-60"
      >
        {isPending ? "Connexion..." : "Se connecter"}
      </button>
    </form>
  );
}
