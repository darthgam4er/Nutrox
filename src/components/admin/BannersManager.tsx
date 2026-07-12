"use client";

import { useTransition } from "react";
import { Megaphone, Eye, EyeOff } from "lucide-react";
import { toggleBanner } from "@/app/admin/actions";

export type AdminBanner = {
  id: string;
  title: string;
  subtitle: string | null;
  slot: string;
  ctaLabel: string | null;
  ctaHref: string | null;
  isActive: boolean;
};

export default function BannersManager({ banners }: { banners: AdminBanner[] }) {
  const [pending, startTransition] = useTransition();

  if (banners.length === 0) {
    return (
      <div className="rounded-[18px] border border-line bg-paper py-16 text-center text-sm text-muted">
        Aucune bannière. Ajoutez-en via le seed ou une future page de création.
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {banners.map((b) => (
        <div key={b.id} className="rounded-[18px] border border-line bg-paper p-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-peri px-2.5 py-1 font-mono text-[11px] font-bold text-cobalt">
              <Megaphone size={12} /> {b.slot}
            </span>
            <span className={`text-[11px] font-semibold ${b.isActive ? "text-success" : "text-muted"}`}>
              {b.isActive ? "En ligne" : "Masquée"}
            </span>
          </div>
          <h3 className="font-display text-lg font-extrabold text-ink">{b.title}</h3>
          {b.subtitle && <p className="mt-0.5 text-sm text-muted">{b.subtitle}</p>}
          {b.ctaLabel && (
            <p className="mt-2 font-mono text-[12px] text-ink2">
              CTA : {b.ctaLabel} → {b.ctaHref}
            </p>
          )}
          <button
            disabled={pending}
            onClick={() => startTransition(() => toggleBanner(b.id))}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-1.5 text-[13px] font-semibold text-ink hover:border-orange disabled:opacity-50"
          >
            {b.isActive ? <EyeOff size={15} /> : <Eye size={15} />}
            {b.isActive ? "Masquer" : "Activer"}
          </button>
        </div>
      ))}
    </div>
  );
}
