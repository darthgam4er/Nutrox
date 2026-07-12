"use client";

import { useState, useTransition, useActionState, useEffect } from "react";
import { Star, Pencil, X, Check, Plus } from "lucide-react";
import { formatMoney } from "@/lib/money";
import {
  toggleProductActive,
  toggleProductFeatured,
  updateProduct,
  createProduct,
  type ActionState,
} from "@/app/admin/actions";

export type AdminProduct = {
  id: string;
  name: string;
  sku: string;
  priceCents: number;
  compareAtCents: number | null;
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  badge: string | null;
  brandName: string | null;
  categoryName: string;
  imageUrl: string | null;
  description: string;
  categoryId: string;
  brandId: string | null;
};

function Toggle({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={`relative h-6 w-11 rounded-full transition-colors ${on ? "bg-success" : "bg-line"}`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
          on ? "translate-x-[22px]" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

type DropdownItem = { id: string; name: string };

function ProductDrawer({
  product,
  categories,
  brands,
  onClose,
}: {
  product: AdminProduct | null;
  categories: DropdownItem[];
  brands: DropdownItem[];
  onClose: () => void;
}) {
  const isEdit = !!product;
  const action = isEdit ? updateProduct : createProduct;
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, {});

  useEffect(() => {
    if (state.ok) onClose();
  }, [state.ok, onClose]);

  return (
    <>
      <div className="fixed inset-0 z-50 bg-ink/40" onClick={onClose} aria-hidden />
      <aside className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-cream shadow-[-20px_0_60px_rgba(20,15,8,0.35)]">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-lg font-extrabold text-ink">
            {isEdit ? "Modifier le produit" : "Ajouter un produit"}
          </h2>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full border border-line">
            <X size={18} />
          </button>
        </div>

        <form action={formAction} className="flex-1 space-y-4 overflow-y-auto p-5">
          {isEdit && <input type="hidden" name="id" value={product.id} />}

          {state.error && (
            <p className="rounded-xl bg-peach px-3 py-2 text-sm text-markdown">{state.error}</p>
          )}

          <Field label="Nom">
            <input name="name" defaultValue={product?.name ?? ""} required className={inputCls} />
          </Field>

          {!isEdit && (
            <Field label="SKU">
              <input name="sku" placeholder="ex: NTX-SPK-50" required className={inputCls} />
            </Field>
          )}

          <Field label="Description">
            <textarea
              name="description"
              defaultValue={product?.description ?? ""}
              required
              rows={3}
              className={`${inputCls} h-auto py-2.5 resize-none`}
            />
          </Field>

          {product?.imageUrl && (
            <div className="flex items-center gap-3 rounded-xl border border-line bg-paper p-3">
              <img
                src={product.imageUrl}
                alt="Product preview"
                className="h-16 w-16 rounded-lg object-cover border border-line bg-cream"
              />
              <div>
                <p className="text-xs font-semibold text-ink2">Aperçu de l&apos;image actuelle</p>
                <p className="max-w-[200px] truncate text-[10px] text-muted">{product.imageUrl}</p>
              </div>
            </div>
          )}

          <Field label="Télécharger un fichier image (Recommandé)">
            <input
              type="file"
              name="imageFile"
              accept="image/*"
              className="w-full text-xs text-muted file:mr-3 file:rounded-lg file:border file:border-line file:bg-paper file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-ink file:cursor-pointer hover:file:border-orange transition-colors"
            />
          </Field>

          <Field label="OU spécifier l'URL de l'image">
            <input name="imageUrl" defaultValue={product?.imageUrl ?? ""} placeholder="https://..." className={inputCls} />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Catégorie">
              <select name="categoryId" defaultValue={product?.categoryId ?? ""} required className={inputCls}>
                <option value="" disabled>Choisir...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Marque (Optionnel)">
              <select name="brandId" defaultValue={product?.brandId ?? ""} className={inputCls}>
                <option value="">Aucune</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Prix (Dh)">
              <input
                name="priceDh"
                type="number"
                step="0.01"
                min="0.01"
                defaultValue={product ? product.priceCents / 100 : ""}
                required
                className={inputCls}
              />
            </Field>
            <Field label="Prix barré (Dh)">
              <input
                name="compareAtDh"
                type="number"
                step="0.01"
                min="0.01"
                defaultValue={product?.compareAtCents ? product.compareAtCents / 100 : ""}
                className={inputCls}
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Stock">
              <input
                name="stock"
                type="number"
                min="0"
                defaultValue={product ? product.stock : 0}
                required
                className={inputCls}
              />
            </Field>
            <Field label="Badge">
              <select name="badge" defaultValue={product?.badge ?? ""} className={inputCls}>
                <option value="">Aucun</option>
                <option value="DEAL OF THE DAY">DEAL OF THE DAY (Hero)</option>
                <option value="NEW">NEW</option>
                <option value="HOT">HOT</option>
                <option value="BESTSELLER">BESTSELLER</option>
              </select>
            </Field>
          </div>

          <div className="flex gap-6 pt-1">
            <label className="flex items-center gap-2 text-sm font-medium text-ink2">
              <input
                type="checkbox"
                name="isActive"
                defaultChecked={product ? product.isActive : true}
                className="accent-orange"
              />{" "}
              Actif
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-ink2">
              <input
                type="checkbox"
                name="isFeatured"
                defaultChecked={product ? product.isFeatured : false}
                className="accent-orange"
              />{" "}
              Mis en avant
            </label>
          </div>

          <button
            disabled={pending}
            type="submit"
            className="btn-shine flex w-full items-center justify-center gap-2 rounded-full bg-orange py-3 text-sm font-semibold text-paper hover:bg-orange-dark disabled:opacity-60"
          >
            <Check size={17} /> {pending ? "Enregistrement…" : "Enregistrer"}
          </button>
        </form>
      </aside>
    </>
  );
}

const inputCls =
  "h-11 w-full rounded-[11px] border border-line bg-paper px-3 text-sm outline-none focus:border-orange";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] font-semibold text-muted">{label}</span>
      {children}
    </label>
  );
}

export default function ProductsTable({
  products,
  categories,
  brands,
}: {
  products: AdminProduct[];
  categories: DropdownItem[];
  brands: DropdownItem[];
}) {
  const [drawerProduct, setDrawerProduct] = useState<AdminProduct | null | undefined>(undefined);
  const [, startTransition] = useTransition();

  return (
    <>
      <div className="mb-4 flex justify-end">
        <button
          onClick={() => setDrawerProduct(null)}
          className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-orange transition-colors"
        >
          <Plus size={16} /> Ajouter un produit
        </button>
      </div>

      <div className="overflow-x-auto rounded-[18px] border border-line bg-paper">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-line text-left font-mono text-[11px] uppercase tracking-wide text-muted">
              <th className="px-4 py-3">Produit</th>
              <th className="px-4 py-3">Prix</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3 text-center">Actif</th>
              <th className="px-4 py-3 text-center">Vedette</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-cream/60">
                <td className="px-4 py-3">
                  <p className="font-semibold text-ink">{p.name}</p>
                  <p className="font-mono text-[11px] text-muted">
                    {p.brandName ? `${p.brandName} · ` : ""}{p.categoryName} · {p.sku}
                  </p>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className="font-display font-extrabold text-ink">{formatMoney(p.priceCents)}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={p.stock <= 10 ? "font-bold text-markdown" : "text-ink2"}>{p.stock}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-center">
                    <Toggle on={p.isActive} label="Actif" onClick={() => startTransition(() => toggleProductActive(p.id))} />
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-center">
                    <button
                      onClick={() => startTransition(() => toggleProductFeatured(p.id))}
                      aria-label="En vedette"
                      className="grid place-items-center"
                    >
                      <Star size={20} className={p.isFeatured ? "fill-amber text-amber" : "text-line"} />
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => setDrawerProduct(p)}
                    className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-[13px] font-semibold text-ink hover:border-orange"
                  >
                    <Pencil size={14} /> Modifier
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {drawerProduct !== undefined && (
        <ProductDrawer
          product={drawerProduct}
          categories={categories}
          brands={brands}
          onClose={() => setDrawerProduct(undefined)}
        />
      )}
    </>
  );
}
