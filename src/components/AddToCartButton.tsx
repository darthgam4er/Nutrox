"use client";

import { useState } from "react";
import { ShoppingCart, Check } from "lucide-react";
import { useCart, type CartLine } from "@/lib/store/cart";
import { triggerFlyToCart } from "@/lib/dom-effects";

type Props = {
  product: Omit<CartLine, "qty">;
  qty?: number;
  label?: string;
  className?: string;
  disabled?: boolean;
};

export default function AddToCartButton({
  product,
  qty = 1,
  label = "Ajouter au panier",
  className = "",
  disabled = false,
}: Props) {
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(false);

  const outOfStock = disabled || product.stock <= 0;

  return (
    <button
      type="button"
      disabled={outOfStock}
      onClick={(e) => {
        triggerFlyToCart(e);
        add(product, qty);
        setAdded(true);
        setTimeout(() => setAdded(false), 1200);
      }}
      className={`btn-shine inline-flex items-center justify-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition-all duration-200 active:scale-[0.96] hover:bg-orange disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-ink ${className}`}
    >
      {added ? <Check size={17} /> : <ShoppingCart size={17} />}
      {outOfStock ? "Rupture de stock" : added ? "Ajouté" : label}
    </button>
  );
}
