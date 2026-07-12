import Link from "next/link";
import { Star } from "lucide-react";
import ProductScene from "./ProductScene";
import AddToCartButton from "./AddToCartButton";
import WishlistButton from "./WishlistButton";
import { formatMoney, discountPct } from "@/lib/money";

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  priceCents: number;
  compareAtCents: number | null;
  badge: string | null;
  ratingAvg: number;
  ratingCount: number;
  stock: number;
  brandName?: string | null;
  sceneKey?: string | null;
  imageUrl?: string | null;
};

const BADGE_STYLE: Record<string, string> = {
  "DEAL OF THE DAY": "bg-orange text-paper",
  HOT: "bg-markdown text-paper",
  NEW: "bg-cobalt text-paper",
  BESTSELLER: "bg-ink text-lime",
};

export default function ProductCard({ p }: { p: ProductCardData }) {
  const pct = discountPct(p.priceCents, p.compareAtCents);

  return (
    <div className="group flex flex-col rounded-[20px] border border-line bg-paper transition-all duration-200 hover:-translate-y-1.5 hover:border-orange hover:shadow-[0_22px_44px_rgba(60,42,24,0.14)]">
      <div className="relative">
        <Link href={`/product/${p.slug}`} className="block overflow-hidden rounded-t-[20px]">
          <ProductScene
            sceneKey={p.sceneKey}
            imageUrl={p.imageUrl}
            alt={p.name}
            className="aspect-[4/3] w-full"
            iconSize={72}
          />
        </Link>
        {p.badge && (
          <span
            className={`absolute left-3 top-3 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wide ${
              BADGE_STYLE[p.badge] ?? "bg-ink text-paper"
            }`}
          >
            {p.badge}
          </span>
        )}
        <div className="absolute right-3 top-3">
          <WishlistButton productId={p.id} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        {p.brandName && (
          <span className="font-mono text-[11px] font-bold uppercase tracking-wide text-orange">
            {p.brandName}
          </span>
        )}
        <Link
          href={`/product/${p.slug}`}
          className="line-clamp-2 text-[15px] font-semibold leading-snug text-ink hover:text-orange"
        >
          {p.name}
        </Link>

        <div className="flex items-center gap-1 text-xs text-muted">
          <Star size={13} className="fill-amber text-amber" />
          <span className="font-medium text-ink2">{p.ratingAvg.toFixed(1)}</span>
          <span>({p.ratingCount})</span>
        </div>

        <div className="mt-auto flex items-end gap-2 pt-1">
          <span className="font-display text-xl font-extrabold text-ink">
            {formatMoney(p.priceCents)}
          </span>
          {p.compareAtCents && (
            <span className="mb-0.5 text-sm text-muted line-through">
              {formatMoney(p.compareAtCents)}
            </span>
          )}
          {pct > 0 && (
            <span className="mb-0.5 ml-auto rounded-md bg-lime px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink">
              -{pct}%
            </span>
          )}
        </div>

        <AddToCartButton
          className="mt-2 w-full"
          product={{
            id: p.id,
            slug: p.slug,
            name: p.name,
            priceCents: p.priceCents,
            image: p.imageUrl,
            scene: p.sceneKey,
            stock: p.stock,
          }}
        />
      </div>
    </div>
  );
}
