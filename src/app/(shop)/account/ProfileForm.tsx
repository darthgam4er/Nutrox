"use client";

import { useActionState, useEffect, useState } from "react";
import { updateProfileAction, type ProfileState } from "./actions";
import { User, AlertCircle, Check } from "lucide-react";

export default function ProfileForm({ initialName, email }: { initialName: string; email: string }) {
  const [state, formAction, pending] = useActionState(updateProfileAction, {} as ProfileState);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (state.ok) {
      setSuccess(true);
      const timer = setTimeout(() => setSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-5">
      {state.error && (
        <div className="flex items-center gap-2 rounded-xl bg-peach px-3.5 py-2.5 text-sm text-markdown animate-fade-up">
          <AlertCircle size={16} /> {state.error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl bg-success-bg px-3.5 py-2.5 text-sm text-success animate-fade-up">
          <Check size={16} /> Profil mis à jour avec succès !
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Nom complet</span>
          <div className="relative">
            <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              name="name"
              defaultValue={initialName}
              required
              className="h-11 w-full rounded-input border border-line bg-cream/30 pl-10 pr-3 text-sm outline-none focus:border-orange"
            />
          </div>
        </label>

        <label className="block space-y-1">
          <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Adresse E-mail</span>
          <input
            type="email"
            value={email}
            disabled
            className="h-11 w-full rounded-input border border-line bg-cream/50 px-3 text-sm text-muted cursor-not-allowed"
          />
        </label>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-line bg-cream/20 p-4">
        <input
          id="deals-toggle"
          type="checkbox"
          defaultChecked
          className="h-4.5 w-4.5 rounded border-line text-orange focus:ring-orange accent-orange"
        />
        <label htmlFor="deals-toggle" className="text-xs text-ink2 font-medium cursor-pointer selection:bg-transparent">
          Je souhaite recevoir les alertes de deals et les nouveautés par e-mail.
        </label>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="btn-shine flex items-center justify-center rounded-full bg-orange px-8 py-3 text-sm font-bold text-paper hover:bg-orange-dark shadow-md disabled:opacity-60"
      >
        {pending ? "Enregistrement…" : "Enregistrer les modifications"}
      </button>
    </form>
  );
}
