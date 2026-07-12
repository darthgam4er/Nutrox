"use client";

import { useState } from "react";
import { Star, CheckCircle2 } from "lucide-react";

type Spec = { label: string; value: string };
type Review = {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  createdAt: Date;
  user: { name: string | null };
};

const TABS = ["Aperçu", "Caractéristiques", "Avis"] as const;

export default function ProductTabs({
  description,
  specs,
  reviews,
  ratingAvg,
  ratingCount,
}: {
  description: string;
  specs: Spec[];
  reviews: Review[];
  ratingAvg: number;
  ratingCount: number;
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Aperçu");

  return (
    <div className="mt-10">
      <div className="flex gap-1 border-b border-line">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`relative px-4 py-3 text-sm font-semibold transition-colors ${
              tab === t ? "text-ink" : "text-muted hover:text-ink2"
            }`}
          >
            {t}
            {tab === t && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded bg-orange" />}
          </button>
        ))}
      </div>

      <div className="py-6">
        {tab === "Aperçu" && (
          <div className="prose max-w-none text-[15px] leading-relaxed text-ink2">
            <p>{description}</p>
          </div>
        )}

        {tab === "Caractéristiques" && (
          <div className="overflow-hidden rounded-[16px] border border-line">
            {specs.length === 0 ? (
              <p className="p-4 text-sm text-muted">Aucune caractéristique renseignée.</p>
            ) : (
              specs.map((s, i) => (
                <div
                  key={i}
                  className={`grid grid-cols-2 gap-4 px-4 py-3 text-sm ${
                    i % 2 ? "bg-paper" : "bg-cream"
                  }`}
                >
                  <span className="font-semibold text-ink">{s.label}</span>
                  <span className="font-mono text-ink2">{s.value}</span>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "Avis" && (
          <div className="grid gap-6 md:grid-cols-[220px_1fr]">
            <div className="rounded-[16px] border border-line bg-paper p-5 text-center md:h-fit">
              <div className="font-display text-5xl font-extrabold text-ink">{ratingAvg.toFixed(1)}</div>
              <div className="mt-1 flex justify-center gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    size={16}
                    className={i <= Math.round(ratingAvg) ? "fill-amber text-amber" : "text-line"}
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-muted">{ratingCount} avis</p>
            </div>

            <div className="space-y-4">
              {reviews.length === 0 ? (
                <p className="text-sm text-muted">Soyez le premier à laisser un avis.</p>
              ) : (
                reviews.map((r) => (
                  <div key={r.id} className="rounded-[16px] border border-line bg-paper p-4">
                    <div className="mb-1 flex items-center gap-2">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-peach font-display text-sm font-bold text-ink">
                        {(r.user.name ?? "N")[0]}
                      </span>
                      <span className="text-sm font-semibold text-ink">{r.user.name ?? "Client Nutrox"}</span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-success">
                        <CheckCircle2 size={12} /> Achat vérifié
                      </span>
                    </div>
                    <div className="mb-1 flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} size={13} className={i <= r.rating ? "fill-amber text-amber" : "text-line"} />
                      ))}
                    </div>
                    {r.title && <p className="text-sm font-semibold text-ink">{r.title}</p>}
                    {r.body && <p className="text-sm text-ink2/80">{r.body}</p>}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
