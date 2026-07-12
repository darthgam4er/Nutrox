"use client";

import { useActionState } from "react";
import { Check, MessageCircle } from "lucide-react";
import { saveSettings, type ActionState } from "@/app/admin/actions";

export default function SettingsForm({ whatsappNumber }: { whatsappNumber: string }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveSettings, {});

  return (
    <form action={formAction} className="max-w-lg space-y-5 rounded-[18px] border border-line bg-paper p-6">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#25D366]/15 text-[#1da851]">
          <MessageCircle size={20} />
        </span>
        <div>
          <h2 className="font-display text-lg font-extrabold text-ink">WhatsApp</h2>
          <p className="text-[13px] text-muted">
            Le numéro utilisé par tous les boutons WhatsApp de la boutique.
          </p>
        </div>
      </div>

      {state.error && (
        <p className="rounded-xl bg-peach px-3 py-2 text-sm text-markdown">{state.error}</p>
      )}
      {state.ok && (
        <p className="flex items-center gap-2 rounded-xl bg-success-bg px-3 py-2 text-sm font-semibold text-success">
          <Check size={16} /> Numéro enregistré — les boutons de la boutique sont à jour.
        </p>
      )}

      <label className="block">
        <span className="mb-1 block text-[12px] font-semibold text-muted">
          Numéro WhatsApp (format marocain)
        </span>
        <input
          name="whatsappNumber"
          defaultValue={whatsappNumber}
          placeholder="0612345678 ou +212 612-345-678"
          required
          className="h-12 w-full rounded-[11px] border border-line bg-cream px-4 font-mono text-sm outline-none focus:border-orange"
        />
        <span className="mt-1 block text-[11px] text-muted">
          Accepte 06…, +212… ou 00212… — il sera normalisé automatiquement.
        </span>
      </label>

      <button
        type="submit"
        disabled={pending}
        className="btn-shine inline-flex items-center gap-2 rounded-full bg-orange px-6 py-3 text-sm font-semibold text-paper hover:bg-orange-dark disabled:opacity-60"
      >
        <Check size={17} /> {pending ? "Enregistrement…" : "Enregistrer"}
      </button>
    </form>
  );
}
