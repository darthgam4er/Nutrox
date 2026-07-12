"use client";

import Link from "next/link";
import { X, Plus, Minus, Trash2, ShoppingCart, Truck } from "lucide-react";
import { useCart, selectSubtotal, selectCount } from "@/lib/store/cart";
import { formatMoney } from "@/lib/money";
import ProductScene from "./ProductScene";

const FREE_SHIP_THRESHOLD = 99900; // 999 Dh in centimes

export default function CartDrawer() {
  const { isOpen, close, lines, setQty, remove } = useCart();
  const subtotal = useCart(selectSubtotal);
  const count = useCart(selectCount);
  const items = Object.values(lines);
  const remaining = Math.max(0, FREE_SHIP_THRESHOLD - subtotal);

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-ink/40 transition-opacity ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={close}
        aria-hidden
      />
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-[420px] flex-col bg-cream shadow-[-20px_0_60px_rgba(20,15,8,0.35)] transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        aria-label="Panier"
        role="dialog"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-ink">
            <ShoppingCart size={18} /> Votre panier ({count})
          </h2>
          <button onClick={close} aria-label="Fermer" className="grid h-9 w-9 place-items-center rounded-full border border-line hover:border-orange">
            <X size={18} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <ShoppingCart size={40} className="text-muted" />
            <p className="text-sm text-muted">Votre panier est vide.</p>
            <button onClick={close} className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-orange">
              Continuer mes achats
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {items.map((l) => (
                <div key={l.id} className="flex gap-3 rounded-2xl border border-line bg-paper p-3">
                  <Link href={`/product/${l.slug}`} onClick={close} className="shrink-0">
                    <ProductScene
                      sceneKey={l.scene}
                      imageUrl={l.image}
                      alt={l.name}
                      className="h-16 w-16 rounded-xl"
                      iconSize={28}
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link
                      href={`/product/${l.slug}`}
                      onClick={close}
                      className="line-clamp-2 text-[13px] font-semibold text-ink hover:text-orange"
                    >
                      {l.name}
                    </Link>
                    <span className="mt-0.5 font-display text-sm font-bold text-ink">
                      {formatMoney(l.priceCents)}
                    </span>
                      <div className="mt-auto flex items-center gap-2">
                        <div className="flex items-center rounded-full border border-line bg-cream/10 overflow-hidden shadow-sm">
                          <button
                            onClick={() => setQty(l.id, l.qty - 1)}
                            className="grid h-7 w-7 place-items-center text-muted hover:bg-cream hover:text-orange transition-all duration-200 active:scale-90"
                            aria-label="Diminuer"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-7 text-center font-sans text-xs font-bold text-ink select-none">{l.qty}</span>
                          <button
                            onClick={() => setQty(l.id, l.qty + 1)}
                            disabled={l.qty >= l.stock}
                            className="grid h-7 w-7 place-items-center text-muted hover:bg-cream hover:text-orange transition-all duration-200 active:scale-90 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-muted"
                            aria-label="Augmenter"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      <button onClick={() => remove(l.id)} className="ml-auto text-muted hover:text-markdown" aria-label="Retirer">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-line bg-paper px-5 py-4">
              <div className="mb-2 flex items-center gap-2 rounded-full bg-success-bg px-3 py-2 text-[12px] font-medium text-success">
                <Truck size={15} />
                {remaining > 0
                  ? `Plus que ${formatMoney(remaining)} pour la livraison gratuite`
                  : "Vous bénéficiez de la livraison gratuite 🎉"}
              </div>
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm text-muted">Sous-total</span>
                <span className="font-display text-xl font-extrabold text-ink">
                  {formatMoney(subtotal)}
                </span>
              </div>
              <Link
                href="/checkout"
                onClick={close}
                className="btn-shine flex w-full items-center justify-center rounded-full bg-orange py-3 text-sm font-semibold text-paper hover:bg-orange-dark"
              >
                Passer au paiement
              </Link>
              <p className="mt-2 text-center text-[11px] text-muted">
                Paiement à la livraison disponible partout au Maroc
              </p>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
