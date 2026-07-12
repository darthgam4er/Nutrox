"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { track } from "@/lib/analytics";

export type CartLine = {
  id: string;
  slug: string;
  name: string;
  priceCents: number;
  image?: string | null;
  scene?: string | null; // category iconKey for the fallback tinted tile
  qty: number;
  stock: number;
};

type CartState = {
  lines: Record<string, CartLine>;
  isOpen: boolean;
  add: (line: Omit<CartLine, "qty">, qty?: number) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
  toggle: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: {},
      isOpen: false,
      add: (line, qty = 1) =>
        set((s) => {
          const existing = s.lines[line.id];
          const nextQty = Math.min((existing?.qty ?? 0) + qty, line.stock);
          track("ADD_TO_CART", { productId: line.id, valueCents: line.priceCents * qty });
          return {
            isOpen: true,
            lines: { ...s.lines, [line.id]: { ...line, qty: Math.max(1, nextQty) } },
          };
        }),
      remove: (id) =>
        set((s) => {
          const next = { ...s.lines };
          if (next[id]) track("REMOVE_FROM_CART", { productId: id });
          delete next[id];
          return { lines: next };
        }),
      setQty: (id, qty) =>
        set((s) => {
          const line = s.lines[id];
          if (!line) return s;
          if (qty <= 0) {
            const next = { ...s.lines };
            delete next[id];
            return { lines: next };
          }
          return { lines: { ...s.lines, [id]: { ...line, qty: Math.min(qty, line.stock) } } };
        }),
      clear: () => set({ lines: {} }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      toggle: () => set((s) => ({ isOpen: !s.isOpen })),
    }),
    { name: "nutrox-cart", partialize: (s) => ({ lines: s.lines }) },
  ),
);

/** Derived selectors (call inside components with useCart). */
export const selectCount = (s: CartState) =>
  Object.values(s.lines).reduce((n, l) => n + l.qty, 0);
export const selectSubtotal = (s: CartState) =>
  Object.values(s.lines).reduce((n, l) => n + l.qty * l.priceCents, 0);
