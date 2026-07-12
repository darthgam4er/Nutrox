"use client";

import { useState, useEffect, useActionState, useTransition } from "react";
import { Pencil, Trash2, X, Plus, Check, Tag, Layers } from "lucide-react";
import {
  saveCategory,
  deleteCategory,
  saveBrand,
  deleteBrand,
  type ActionState,
} from "@/app/admin/actions";

export type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  iconKey: string | null;
  productCount: number;
};
export type AdminBrand = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  productCount: number;
};

const ICON_KEYS = ["fridges", "kitchen", "laundry", "tvs", "phones", "smartphones", "laptops", "audio"];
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

// ── Category drawer ──────────────────────────────────────────────────────────
function CategoryDrawer({ category, onClose }: { category: AdminCategory | null; onClose: () => void }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveCategory, {});
  useEffect(() => { if (state.ok) onClose(); }, [state.ok, onClose]);
  return (
    <>
      <div className="fixed inset-0 z-50 bg-ink/40" onClick={onClose} aria-hidden />
      <aside className="fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col bg-cream shadow-[-20px_0_60px_rgba(20,15,8,0.35)]">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-lg font-extrabold text-ink">
            {category ? "Modifier la catégorie" : "Nouvelle catégorie"}
          </h2>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full border border-line"><X size={18} /></button>
        </div>
        <form action={formAction} className="flex-1 space-y-4 overflow-y-auto p-5">
          {category && <input type="hidden" name="id" value={category.id} />}
          {state.error && <p className="rounded-xl bg-peach px-3 py-2 text-sm text-markdown">{state.error}</p>}
          <Field label="Nom"><input name="name" defaultValue={category?.name ?? ""} required className={inputCls} /></Field>
          <Field label="Description (optionnel)">
            <textarea name="description" defaultValue={category?.description ?? ""} rows={2} className={`${inputCls} h-auto resize-none py-2.5`} />
          </Field>
          <Field label="Icône / ambiance">
            <select name="iconKey" defaultValue={category?.iconKey ?? ""} className={inputCls}>
              <option value="">Aucune</option>
              {ICON_KEYS.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </Field>
          <button type="submit" disabled={pending} className="btn-shine flex w-full items-center justify-center gap-2 rounded-full bg-orange py-3 text-sm font-semibold text-paper hover:bg-orange-dark disabled:opacity-60">
            <Check size={17} /> {pending ? "Enregistrement…" : "Enregistrer"}
          </button>
        </form>
      </aside>
    </>
  );
}

// ── Brand drawer ─────────────────────────────────────────────────────────────
function BrandDrawer({ brand, onClose }: { brand: AdminBrand | null; onClose: () => void }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveBrand, {});
  useEffect(() => { if (state.ok) onClose(); }, [state.ok, onClose]);
  return (
    <>
      <div className="fixed inset-0 z-50 bg-ink/40" onClick={onClose} aria-hidden />
      <aside className="fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col bg-cream shadow-[-20px_0_60px_rgba(20,15,8,0.35)]">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-lg font-extrabold text-ink">{brand ? "Modifier la marque" : "Nouvelle marque"}</h2>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full border border-line"><X size={18} /></button>
        </div>
        <form action={formAction} className="flex-1 space-y-4 overflow-y-auto p-5">
          {brand && <input type="hidden" name="id" value={brand.id} />}
          {state.error && <p className="rounded-xl bg-peach px-3 py-2 text-sm text-markdown">{state.error}</p>}
          <Field label="Nom"><input name="name" defaultValue={brand?.name ?? ""} required className={inputCls} /></Field>
          <Field label="Logo (URL, optionnel)"><input name="logoUrl" defaultValue={brand?.logoUrl ?? ""} placeholder="https://..." className={inputCls} /></Field>
          <button type="submit" disabled={pending} className="btn-shine flex w-full items-center justify-center gap-2 rounded-full bg-orange py-3 text-sm font-semibold text-paper hover:bg-orange-dark disabled:opacity-60">
            <Check size={17} /> {pending ? "Enregistrement…" : "Enregistrer"}
          </button>
        </form>
      </aside>
    </>
  );
}

function DeleteBtn({ onDelete, disabled, title }: { onDelete: () => void; disabled: boolean; title: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      onClick={() => start(onDelete)}
      disabled={disabled || pending}
      title={disabled ? "Supprimez/déplacez d'abord les produits" : title}
      className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted hover:border-markdown hover:text-markdown disabled:cursor-not-allowed disabled:opacity-40"
    >
      <Trash2 size={14} />
    </button>
  );
}

export default function CatalogManager({
  categories,
  brands,
}: {
  categories: AdminCategory[];
  brands: AdminBrand[];
}) {
  const [editingCat, setEditingCat] = useState<AdminCategory | null>(null);
  const [catDrawer, setCatDrawer] = useState(false);
  const [editingBrand, setEditingBrand] = useState<AdminBrand | null>(null);
  const [brandDrawer, setBrandDrawer] = useState(false);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Categories */}
      <section className="rounded-[18px] border border-line bg-paper">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-ink">
            <Layers size={18} /> Catégories
          </h2>
          <button
            onClick={() => { setEditingCat(null); setCatDrawer(true); }}
            className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[13px] font-semibold text-paper hover:bg-orange"
          >
            <Plus size={15} /> Ajouter
          </button>
        </div>
        <div className="divide-y divide-line">
          {categories.map((c) => (
            <div key={c.id} className="flex items-center gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{c.name}</p>
                <p className="font-mono text-[11px] text-muted">/{c.slug} · {c.productCount} produit(s)</p>
              </div>
              <button
                onClick={() => { setEditingCat(c); setCatDrawer(true); }}
                className="grid h-8 w-8 place-items-center rounded-full border border-line text-ink hover:border-orange"
              ><Pencil size={14} /></button>
              <DeleteBtn onDelete={() => deleteCategory(c.id)} disabled={c.productCount > 0} title="Supprimer" />
            </div>
          ))}
        </div>
      </section>

      {/* Brands */}
      <section className="rounded-[18px] border border-line bg-paper">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-ink">
            <Tag size={18} /> Marques
          </h2>
          <button
            onClick={() => { setEditingBrand(null); setBrandDrawer(true); }}
            className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[13px] font-semibold text-paper hover:bg-orange"
          >
            <Plus size={15} /> Ajouter
          </button>
        </div>
        <div className="divide-y divide-line">
          {brands.map((b) => (
            <div key={b.id} className="flex items-center gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{b.name}</p>
                <p className="font-mono text-[11px] text-muted">{b.productCount} produit(s)</p>
              </div>
              <button
                onClick={() => { setEditingBrand(b); setBrandDrawer(true); }}
                className="grid h-8 w-8 place-items-center rounded-full border border-line text-ink hover:border-orange"
              ><Pencil size={14} /></button>
              <DeleteBtn onDelete={() => deleteBrand(b.id)} disabled={b.productCount > 0} title="Supprimer" />
            </div>
          ))}
        </div>
      </section>

      {catDrawer && <CategoryDrawer category={editingCat} onClose={() => setCatDrawer(false)} />}
      {brandDrawer && <BrandDrawer brand={editingBrand} onClose={() => setBrandDrawer(false)} />}
    </div>
  );
}
