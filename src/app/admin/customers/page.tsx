import type { Metadata } from "next";
import { Users } from "lucide-react";
import { adminListCustomers } from "@/lib/admin";
import { formatMoney } from "@/lib/money";

export const metadata: Metadata = { title: "Clients — Admin" };

export default async function AdminCustomersPage() {
  const customers = await adminListCustomers();

  return (
    <div className="px-5 py-6 sm:px-8">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-extrabold text-ink">Clients</h1>
        <p className="text-sm text-muted">{customers.length} client(s) inscrit(s) sur Nutrox.</p>
      </header>

      {customers.length === 0 ? (
        <div className="rounded-[18px] border border-line bg-paper py-16 text-center">
          <Users size={40} className="mx-auto text-muted opacity-40" />
          <p className="mt-2 font-display text-lg font-extrabold text-ink">Aucun client inscrit</p>
          <p className="mt-1 text-sm text-muted">Les comptes créés apparaîtront ici.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[18px] border border-line bg-paper">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-line text-left font-mono text-[11px] uppercase tracking-wide text-muted">
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Inscrit le</th>
                <th className="px-4 py-3 text-center">Commandes</th>
                <th className="px-4 py-3 text-right">Total dépensé</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-cream/60">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink">{c.name ?? "—"}</p>
                    <p className="text-[12px] text-muted">{c.email}</p>
                  </td>
                  <td className="px-4 py-3 text-ink2">{c.createdAt.toLocaleDateString("fr-MA")}</td>
                  <td className="px-4 py-3 text-center font-mono text-ink2">{c.orderCount}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-display font-extrabold text-ink">
                    {formatMoney(c.spentCents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
