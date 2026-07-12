"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { X } from "lucide-react";
import { formatMoney } from "@/lib/money";

type Brand = { name: string; slug: string; _count: { products: number } };

export function useFilterNav() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  return useCallback(
    (mutate: (p: URLSearchParams) => void) => {
      const next = new URLSearchParams(params.toString());
      mutate(next);
      router.push(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [router, pathname, params],
  );
}

const SORTS = [
  { key: "featured", label: "Populaires" },
  { key: "price-asc", label: "Prix ↑" },
  { key: "price-desc", label: "Prix ↓" },
  { key: "rating", label: "Notes" },
] as const;

export function SortPills() {
  const params = useSearchParams();
  const nav = useFilterNav();
  const current = params.get("sort") ?? "featured";
  return (
    <div className="flex flex-wrap gap-2">
      {SORTS.map((s) => (
        <button
          key={s.key}
          onClick={() => nav((p) => (s.key === "featured" ? p.delete("sort") : p.set("sort", s.key)))}
          className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
            current === s.key ? "bg-ink text-paper" : "border border-line bg-paper text-ink2 hover:border-orange"
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}

export function ActiveChips({ brands }: { brands: Brand[] }) {
  const params = useSearchParams();
  const nav = useFilterNav();
  const active: { label: string; clear: (p: URLSearchParams) => void }[] = [];

  for (const b of params.getAll("brand")) {
    const name = brands.find((x) => x.slug === b)?.name ?? b;
    active.push({ label: name, clear: (p) => p.delete("brand", b) });
  }
  const price = params.get("maxPrice");
  if (price) active.push({ label: `≤ ${formatMoney(Number(price))}`, clear: (p) => p.delete("maxPrice") });
  const rating = params.get("rating");
  if (rating) active.push({ label: `${rating}★ & +`, clear: (p) => p.delete("rating") });

  if (active.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {active.map((a, i) => (
        <button
          key={i}
          onClick={() => nav(a.clear)}
          className="inline-flex items-center gap-1 rounded-full bg-peach px-3 py-1 text-[12px] font-semibold text-ink hover:bg-orange hover:text-paper"
        >
          {a.label} <X size={13} />
        </button>
      ))}
      <button
        onClick={() => nav((p) => { p.delete("brand"); p.delete("maxPrice"); p.delete("rating"); })}
        className="text-[12px] font-semibold text-orange hover:underline"
      >
        Tout effacer
      </button>
    </div>
  );
}

export default function FilterSidebar({
  brands,
  maxPriceCents,
}: {
  brands: Brand[];
  maxPriceCents: number;
}) {
  const params = useSearchParams();
  const nav = useFilterNav();
  const selectedBrands = params.getAll("brand");
  const maxPrice = Number(params.get("maxPrice")) || maxPriceCents;
  const rating = params.get("rating");

  return (
    <div className="space-y-6">
      {/* Brands */}
      {brands.length > 0 && (
        <div>
          <h3 className="mb-2 font-mono text-[11px] font-bold uppercase tracking-wide text-muted">Marques</h3>
          <div className="flex flex-wrap gap-2">
            {brands.map((b) => {
              const on = selectedBrands.includes(b.slug);
              return (
                <button
                  key={b.slug}
                  onClick={() =>
                    nav((p) => (on ? p.delete("brand", b.slug) : p.append("brand", b.slug)))
                  }
                  className={`rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                    on ? "bg-orange text-paper" : "border border-line bg-paper text-ink2 hover:border-orange"
                  }`}
                >
                  {b.name} <span className="opacity-60">({b._count.products})</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Max price */}
      {maxPriceCents > 0 && (
        <div>
          <h3 className="mb-2 font-mono text-[11px] font-bold uppercase tracking-wide text-muted">Prix maximum</h3>
          <input
            type="range"
            min={0}
            max={maxPriceCents}
            step={10000}
            defaultValue={maxPrice}
            onChange={(e) =>
              nav((p) => {
                const v = Number(e.target.value);
                if (v >= maxPriceCents) p.delete("maxPrice");
                else p.set("maxPrice", String(v));
              })
            }
            className="w-full accent-orange"
          />
          <div className="mt-1 flex justify-between font-mono text-[11px] text-muted">
            <span>0 Dh</span>
            <span className="font-bold text-ink">{formatMoney(maxPrice)}</span>
          </div>
        </div>
      )}

      {/* Rating */}
      <div>
        <h3 className="mb-2 font-mono text-[11px] font-bold uppercase tracking-wide text-muted">Note minimum</h3>
        <div className="space-y-1.5">
          {[4, 3, 2].map((r) => (
            <label key={r} className="flex cursor-pointer items-center gap-2 text-sm text-ink2">
              <input
                type="radio"
                name="rating"
                checked={rating === String(r)}
                onChange={() => nav((p) => p.set("rating", String(r)))}
                className="accent-orange"
              />
              {r}★ & plus
            </label>
          ))}
          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink2">
            <input type="radio" name="rating" checked={!rating} onChange={() => nav((p) => p.delete("rating"))} className="accent-orange" />
            Toutes les notes
          </label>
        </div>
      </div>
    </div>
  );
}
