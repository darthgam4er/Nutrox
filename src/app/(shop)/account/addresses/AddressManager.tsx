"use client";

import { useActionState, useEffect, useState } from "react";
import { saveAddressAction, deleteAddressAction } from "../actions";
import { Plus, Trash2, Edit2, MapPin, Check, AlertCircle } from "lucide-react";

type AddressData = {
  id: string;
  fullName: string;
  line1: string;
  line2: string | null;
  city: string;
  region: string;
  postalCode: string;
  phone: string | null;
  isDefault: boolean;
};

export default function AddressManager({ initialAddresses }: { initialAddresses: AddressData[] }) {
  const [addresses, setAddresses] = useState<AddressData[]>(initialAddresses);
  const [isEditing, setIsEditing] = useState(false);
  const [editingAddress, setEditingAddress] = useState<AddressData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form states
  const [form, setForm] = useState({
    fullName: "",
    line1: "",
    line2: "",
    city: "",
    region: "",
    postalCode: "",
    phone: "",
    isDefault: false,
  });

  // Sync addresses from server component props
  useEffect(() => {
    setAddresses(initialAddresses);
  }, [initialAddresses]);

  const handleEdit = (addr: AddressData) => {
    setEditingAddress(addr);
    setForm({
      fullName: addr.fullName,
      line1: addr.line1,
      line2: addr.line2 || "",
      city: addr.city,
      region: addr.region,
      postalCode: addr.postalCode,
      phone: addr.phone || "",
      isDefault: addr.isDefault,
    });
    setIsEditing(true);
    setError(null);
  };

  const handleAddNew = () => {
    setEditingAddress(null);
    setForm({
      fullName: "",
      line1: "",
      line2: "",
      city: "",
      region: "",
      postalCode: "",
      phone: "",
      isDefault: addresses.length === 0, // default if first address
    });
    setIsEditing(true);
    setError(null);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditingAddress(null);
    setError(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Basic validation
    if (!form.fullName.trim()) return setError("Nom complet requis.");
    if (!form.line1.trim()) return setError("Adresse requise.");
    if (!form.city.trim()) return setError("Ville requise.");
    if (!form.region.trim()) return setError("Région requise.");
    if (!form.postalCode.trim()) return setError("Code postal requis.");
    if (!form.phone.trim()) return setError("Téléphone requis.");

    const res = await saveAddressAction({
      id: editingAddress?.id,
      ...form,
    });

    if (res.ok) {
      setSuccess(editingAddress ? "Adresse mise à jour !" : "Adresse créée !");
      setIsEditing(false);
      setEditingAddress(null);
      setTimeout(() => setSuccess(null), 3000);
    } else {
      setError(res.error || "Une erreur est survenue.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Voulez-vous vraiment supprimer cette adresse ?")) return;
    setError(null);
    setSuccess(null);

    const res = await deleteAddressAction(id);
    if (res.ok) {
      setSuccess("Adresse supprimée !");
      setTimeout(() => setSuccess(null), 3000);
    } else {
      setError(res.error || "Impossible de supprimer l'adresse.");
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-peach px-3.5 py-2.5 text-sm text-markdown animate-fade-up">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl bg-success-bg px-3.5 py-2.5 text-sm text-success animate-fade-up">
          <Check size={16} /> {success}
        </div>
      )}

      {isEditing ? (
        /* Form view */
        <form onSubmit={handleSave} className="space-y-4 animate-fade-up">
          <h3 className="font-display text-base font-extrabold text-ink">
            {editingAddress ? "Modifier l'adresse" : "Ajouter une adresse"}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Nom complet</span>
              <input
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Sam Rivera"
                className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm outline-none focus:border-orange"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Téléphone</span>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="0612345678"
                className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm outline-none focus:border-orange"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Adresse</span>
            <input
              value={form.line1}
              onChange={(e) => setForm({ ...form, line1: e.target.value })}
              placeholder="123 Rue de la Liberté"
              className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm outline-none focus:border-orange"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Complément d&apos;adresse (Optionnel)</span>
            <input
              value={form.line2}
              onChange={(e) => setForm({ ...form, line2: e.target.value })}
              placeholder="Appartement, Étage, Bâtiment"
              className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm outline-none focus:border-orange"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block space-y-1">
              <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Ville</span>
              <input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Casablanca"
                className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm outline-none focus:border-orange"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Région</span>
              <input
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
                placeholder="Casablanca-Settat"
                className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm outline-none focus:border-orange"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[12px] font-bold text-muted uppercase tracking-wider">Code Postal</span>
              <input
                value={form.postalCode}
                onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                placeholder="20000"
                className="h-11 w-full rounded-input border border-line bg-cream/30 px-3 text-sm outline-none focus:border-orange"
              />
            </label>
          </div>

          <div className="flex items-center gap-2 py-1">
            <input
              id="default-toggle"
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
              className="h-4.5 w-4.5 rounded border-line text-orange focus:ring-orange accent-orange"
            />
            <label htmlFor="default-toggle" className="text-xs text-ink2 font-medium cursor-pointer">
              Définir comme adresse de livraison par défaut
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="rounded-full bg-orange px-6 py-2.5 text-xs font-bold text-paper hover:bg-orange-dark shadow-sm"
            >
              Enregistrer
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-full border border-line bg-paper px-6 py-2.5 text-xs font-bold text-ink hover:bg-cream"
            >
              Annuler
            </button>
          </div>
        </form>
      ) : (
        /* List view */
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display text-sm font-extrabold text-ink">Adresses enregistrées</h3>
            <button
              onClick={handleAddNew}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-bold text-paper hover:bg-orange transition-colors"
            >
              <Plus size={13} /> Ajouter une adresse
            </button>
          </div>

          {addresses.length === 0 ? (
            <div className="text-center py-12 border border-line border-dashed rounded-2xl bg-paper px-4 space-y-3">
              <MapPin size={30} className="mx-auto text-muted opacity-40" />
              <p className="text-xs text-muted">Aucune adresse enregistrée pour le moment.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {addresses.map((a) => (
                <div
                  key={a.id}
                  className={`rounded-xl border p-4.5 flex flex-col justify-between min-h-[140px] transition-all ${
                    a.isDefault
                      ? "border-orange bg-peach/15 shadow-sm"
                      : "border-line bg-paper"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-bold text-ink uppercase tracking-wide truncate">
                        {a.fullName}
                      </span>
                      {a.isDefault && (
                        <span className="rounded-full bg-orange/10 px-2 py-0.5 font-mono text-[9px] font-bold text-orange uppercase tracking-wider">
                          Défaut
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted leading-relaxed">
                      {a.line1}
                      {a.line2 && <span className="block">{a.line2}</span>}
                      <span className="block">
                        {a.postalCode} {a.city}, {a.region}
                      </span>
                      {a.phone && <span className="block mt-1 text-ink2/70">Tél : {a.phone}</span>}
                    </p>
                  </div>

                  <div className="flex gap-3 mt-4 pt-3 border-t border-line/60">
                    <button
                      onClick={() => handleEdit(a)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-muted hover:text-orange"
                    >
                      <Edit2 size={12} /> Modifier
                    </button>
                    <button
                      onClick={() => handleDelete(a.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-muted hover:text-markdown ml-auto"
                    >
                      <Trash2 size={12} /> Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
