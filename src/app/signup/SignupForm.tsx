"use client";

import { useActionState } from "react";
import { AlertCircle, UserPlus } from "lucide-react";
import { signupAction, type SignupState } from "./actions";

const inputCls =
  "h-12 w-full rounded-[11px] border border-line bg-cream px-4 text-sm outline-none focus:border-orange";

export default function SignupForm() {
  const [state, formAction, pending] = useActionState<SignupState, FormData>(signupAction, {});

  return (
    <form action={formAction} className="space-y-4">
      {state.error && (
        <div className="flex items-center gap-2 rounded-xl bg-peach px-3 py-2 text-sm text-markdown">
          <AlertCircle size={16} /> {state.error}
        </div>
      )}

      <label className="block">
        <span className="mb-1 block text-[13px] font-semibold text-ink">Nom complet</span>
        <input name="name" type="text" required autoComplete="name" placeholder="Sam Bennani" className={inputCls} />
      </label>

      <label className="block">
        <span className="mb-1 block text-[13px] font-semibold text-ink">Email</span>
        <input name="email" type="email" required autoComplete="email" placeholder="vous@exemple.ma" className={inputCls} />
      </label>

      <label className="block">
        <span className="mb-1 block text-[13px] font-semibold text-ink">Mot de passe</span>
        <input name="password" type="password" required minLength={8} autoComplete="new-password" placeholder="8 caractères minimum" className={inputCls} />
      </label>

      <button
        type="submit"
        disabled={pending}
        className="btn-shine flex w-full items-center justify-center gap-2 rounded-full bg-orange py-3 text-sm font-semibold text-paper hover:bg-orange-dark disabled:opacity-60"
      >
        <UserPlus size={17} /> {pending ? "Création…" : "Créer mon compte"}
      </button>
    </form>
  );
}
