"use client";

import { useState } from "react";
import { Plus, Minus, ShoppingCart, Check } from "lucide-react";
import { useCart, type CartLine } from "@/lib/store/cart";
import { formatMoney } from "@/lib/money";
import { triggerFlyToCart } from "@/lib/dom-effects";

export default function QtyAddToCart({ product }: { product: Omit<CartLine, "qty"> }) {
  const add = useCart((s) => s.add);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const out = product.stock <= 0;
  const lineTotal = product.priceCents * qty;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center rounded-full border border-line bg-paper overflow-hidden shadow-sm">
        <button
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          className="grid h-11 w-11 place-items-center text-muted hover:bg-cream/40 hover:text-orange transition-all duration-200 active:scale-90"
          aria-label="Diminuer"
        >
          <Minus size={15} />
        </button>
        <span className="w-9 text-center font-display text-[15px] font-extrabold text-ink select-none">{qty}</span>
        <button
          onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
          disabled={qty >= product.stock}
          className="grid h-11 w-11 place-items-center text-muted hover:bg-cream/40 hover:text-orange transition-all duration-200 active:scale-90 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-muted"
          aria-label="Augmenter"
        >
          <Plus size={15} />
        </button>
      </div>

      <button
        disabled={out}
        onClick={(e) => {
          triggerFlyToCart(e);
          add(product, qty);
          setAdded(true);
          setTimeout(() => setAdded(false), 1400);
        }}
        className="btn-shine inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-orange px-6 py-3 text-sm font-semibold text-paper hover:bg-orange-dark transition-all duration-200 active:scale-[0.97] shadow-[0_6px_18px_rgba(245,80,30,0.25)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-orange disabled:shadow-none"
      >
        {added ? <Check size={18} /> : <ShoppingCart size={18} />}
        {out ? "Rupture de stock" : added ? "Ajouté au panier" : `Ajouter · ${formatMoney(lineTotal)}`}
      </button>
    </div>
  );
}
