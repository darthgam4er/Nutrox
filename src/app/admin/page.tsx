import type { Metadata } from "next";
import Link from "next/link";
import { DollarSign, ShoppingBag, Users, Percent, Package, AlertTriangle, Star } from "lucide-react";
import { getDashboardStats, getFunnelStats } from "@/lib/admin";
import { formatMoney } from "@/lib/money";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/enums";

export const metadata: Metadata = { title: "Tableau de bord admin" };

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-amber/20 text-[#9a6a00]",
  CONFIRMED: "bg-peri text-cobalt",
  FULFILLING: "bg-peri text-cobalt",
  SHIPPED: "bg-peach text-orange",
  DELIVERED: "bg-success-bg text-success",
  CANCELLED: "bg-line text-muted",
  REFUNDED: "bg-line text-muted",
};

const FUNNEL_LABEL: Record<string, string> = {
  PAGE_VIEW: "Visites",
  PRODUCT_VIEW: "Vues produit",
  ADD_TO_CART: "Ajouts au panier",
  BEGIN_CHECKOUT: "Checkouts démarrés",
  PURCHASE: "Achats",
};

export default async function AdminDashboard() {
  const [s, funnel] = await Promise.all([getDashboardStats(), getFunnelStats()]);
  const funnelMax = Math.max(1, ...funnel.map((f) => f.sessions));

  const kpis = [
    { label: "Chiffre d'affaires", value: formatMoney(s.revenueCents), Icon: DollarSign, tint: "bg-success-bg text-success" },
    { label: "Commandes", value: String(s.orderCount), Icon: ShoppingBag, tint: "bg-peri text-cobalt" },
    { label: "Clients", value: String(s.customerCount), Icon: Users, tint: "bg-peach text-orange" },
    { label: "Taux de conversion", value: `${s.conversion}%`, Icon: Percent, tint: "bg-[#eef7ce] text-[#6e8a1e]" },
  ];

  return (
    <div className="px-5 py-6 sm:px-8">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-extrabold text-ink">Tableau de bord</h1>
        <p className="text-sm text-muted">Vue d&apos;ensemble de votre boutique Nutrox.</p>
      </header>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map(({ label, value, Icon, tint }) => (
          <div key={label} className="rounded-[18px] border border-line bg-paper p-4">
            <span className={`mb-3 grid h-9 w-9 place-items-center rounded-full ${tint}`}>
              <Icon size={17} />
            </span>
            <p className="font-display text-2xl font-extrabold text-ink">{value}</p>
            <p className="text-[13px] text-muted">{label}</p>
          </div>
        ))}
      </div>

      {/* Low-stock alert */}
      {s.lowStock > 0 && (
        <div className="mt-4 flex items-center gap-3 rounded-[16px] border border-amber/40 bg-amber/10 px-4 py-3">
          <AlertTriangle size={18} className="text-[#9a6a00]" />
          <p className="text-sm text-ink2">
            <span className="font-semibold">{s.lowStock} produit(s)</span> ont un stock faible (≤ 10).{" "}
            <Link href="/admin/products" className="font-semibold text-orange hover:underline">
              Gérer le stock →
            </Link>
          </p>
        </div>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        {/* Recent orders */}
        <div className="rounded-[18px] border border-line bg-paper p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-ink">Commandes récentes</h2>
            <Link href="/admin/orders" className="text-[13px] font-semibold text-orange hover:underline">
              Tout voir
            </Link>
          </div>
          {s.recentOrders.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">Aucune commande pour le moment.</p>
          ) : (
            <div className="divide-y divide-line">
              {s.recentOrders.map((o) => (
                <div key={o.id} className="flex items-center justify-between py-2.5">
                  <div className="min-w-0">
                    <p className="font-mono text-[13px] font-bold text-ink">{o.orderNumber}</p>
                    <p className="truncate text-[12px] text-muted">{o.email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${STATUS_STYLE[o.status] ?? ""}`}>
                      {ORDER_STATUS_LABEL[o.status as OrderStatus] ?? o.status}
                    </span>
                    <span className="font-display text-sm font-extrabold text-ink">{formatMoney(o.totalCents)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top products */}
        <div className="rounded-[18px] border border-line bg-paper p-5">
          <div className="mb-3 flex items-center gap-2">
            <Package size={18} className="text-ink" />
            <h2 className="font-display text-lg font-extrabold text-ink">Produits populaires</h2>
          </div>
          <div className="space-y-3">
            {s.topProducts.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3">
                <p className="min-w-0 flex-1 truncate text-[13px] font-medium text-ink2">{p.name}</p>
                <span className="flex items-center gap-1 text-[12px] text-muted">
                  <Star size={12} className="fill-amber text-amber" />
                  {p.ratingAvg.toFixed(1)}
                </span>
                <span className="w-16 text-right font-mono text-[12px] text-muted">{p.stock} u.</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Conversion funnel (last 30 days, unique sessions per stage) */}
      <div className="mt-6 rounded-[18px] border border-line bg-paper p-5">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="font-display text-lg font-extrabold text-ink">Funnel de conversion</h2>
          <span className="text-[12px] text-muted">30 derniers jours · sessions uniques</span>
        </div>
        {funnel.every((f) => f.sessions === 0) ? (
          <p className="py-6 text-center text-sm text-muted">
            Aucun événement pour le moment — le funnel se remplit dès que des visiteurs
            naviguent sur la boutique.
          </p>
        ) : (
          <div className="mt-3 space-y-2.5">
            {funnel.map((f) => (
              <div key={f.type} className="flex items-center gap-3">
                <span className="w-40 shrink-0 text-[13px] font-medium text-ink2">
                  {FUNNEL_LABEL[f.type] ?? f.type}
                </span>
                <div className="h-6 flex-1 overflow-hidden rounded-full bg-cream">
                  <div
                    className="h-full rounded-full bg-orange/80"
                    style={{ width: `${Math.max(2, Math.round((f.sessions / funnelMax) * 100))}%` }}
                  />
                </div>
                <span className="w-14 text-right font-mono text-[12px] font-bold text-ink">
                  {f.sessions}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
