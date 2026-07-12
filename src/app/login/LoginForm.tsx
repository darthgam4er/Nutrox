"use client";

import { useActionState } from "react";
import { AlertCircle, LogIn } from "lucide-react";
import { loginAction, type LoginState } from "./actions";

export default function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(loginAction, {});

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />

      {state.error && (
        <div className="flex items-center gap-2 rounded-xl bg-peach px-3 py-2 text-sm text-markdown">
          <AlertCircle size={16} /> {state.error}
        </div>
      )}

      <label className="block">
        <span className="mb-1 block text-[13px] font-semibold text-ink">Email</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="vous@exemple.ma"
          className="h-12 w-full rounded-[11px] border border-line bg-cream px-4 text-sm outline-none focus:border-orange"
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-[13px] font-semibold text-ink">Mot de passe</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="••••••••"
          className="h-12 w-full rounded-[11px] border border-line bg-cream px-4 text-sm outline-none focus:border-orange"
        />
      </label>

      <button
        type="submit"
        disabled={pending}
        className="btn-shine flex w-full items-center justify-center gap-2 rounded-full bg-orange py-3 text-sm font-semibold text-paper hover:bg-orange-dark disabled:opacity-60"
      >
        <LogIn size={17} /> {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
