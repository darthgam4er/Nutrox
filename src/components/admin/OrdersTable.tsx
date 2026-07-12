"use client";

import { useTransition } from "react";
import { ArrowRight, XCircle, MessageCircle } from "lucide-react";
import { formatMoney } from "@/lib/money";
import { ORDER_STATUS_LABEL, ORDER_FLOW, type OrderStatus } from "@/lib/enums";
import { advanceOrder, cancelOrder } from "@/app/admin/actions";
import { waLink, normalizeMaPhone, WA_MESSAGES } from "@/lib/whatsapp";

export type AdminOrder = {
  id: string;
  orderNumber: string;
  email: string;
  itemCount: number;
  totalCents: number;
  status: string;
  paymentMethod: string;
  phone: string | null;
  createdAt: string;
};

/** Status-appropriate WhatsApp message for messaging the customer. */
function customerWaMessage(o: AdminOrder): string {
  if (o.status === "PENDING") return WA_MESSAGES.adminConfirm(o.orderNumber, formatMoney(o.totalCents));
  if (o.status === "SHIPPED") return WA_MESSAGES.adminShipped(o.orderNumber);
  return WA_MESSAGES.adminGeneric(o.orderNumber);
}

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-amber/20 text-[#9a6a00]",
  CONFIRMED: "bg-peri text-cobalt",
  FULFILLING: "bg-peri text-cobalt",
  SHIPPED: "bg-peach text-orange",
  DELIVERED: "bg-success-bg text-success",
  CANCELLED: "bg-line text-muted",
  REFUNDED: "bg-line text-muted",
};

export default function OrdersTable({ orders }: { orders: AdminOrder[] }) {
  const [pending, startTransition] = useTransition();

  if (orders.length === 0) {
    return (
      <div className="rounded-[18px] border border-line bg-paper py-16 text-center">
        <p className="font-display text-lg font-extrabold text-ink">Aucune commande</p>
        <p className="mt-1 text-sm text-muted">Les commandes passées en boutique apparaîtront ici.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-[18px] border border-line bg-paper">
      <table className="w-full min-w-[760px] text-sm">
        <thead>
          <tr className="border-b border-line text-left font-mono text-[11px] uppercase tracking-wide text-muted">
            <th className="px-4 py-3">Commande</th>
            <th className="px-4 py-3">Client</th>
            <th className="px-4 py-3">Total</th>
            <th className="px-4 py-3">Paiement</th>
            <th className="px-4 py-3">Statut</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {orders.map((o) => {
            const idx = ORDER_FLOW.indexOf(o.status as OrderStatus);
            const nextStatus = idx >= 0 && idx < ORDER_FLOW.length - 1 ? ORDER_FLOW[idx + 1] : null;
            const terminal = o.status === "CANCELLED" || o.status === "REFUNDED";
            return (
              <tr key={o.id} className="align-middle hover:bg-cream/60">
                <td className="px-4 py-3">
                  <p className="font-mono text-[13px] font-bold text-ink">{o.orderNumber}</p>
                  <p className="text-[11px] text-muted">{o.createdAt} · {o.itemCount} article(s)</p>
                </td>
                <td className="px-4 py-3 text-ink2">
                  <p>{o.email}</p>
                  {o.phone && <p className="font-mono text-[11px] text-muted">{o.phone}</p>}
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-display font-extrabold text-ink">
                  {formatMoney(o.totalCents)}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-cream px-2 py-1 font-mono text-[11px] text-ink2">
                    {o.paymentMethod === "COD" ? "À la livraison" : o.paymentMethod}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${STATUS_STYLE[o.status] ?? ""}`}>
                    {ORDER_STATUS_LABEL[o.status as OrderStatus] ?? o.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    {(() => {
                      const num = normalizeMaPhone(o.phone);
                      return num ? (
                        <a
                          href={waLink(customerWaMessage(o), num)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Contacter le client sur WhatsApp"
                          aria-label="WhatsApp client"
                          className="grid h-8 w-8 place-items-center rounded-full bg-[#25D366] text-white transition-transform hover:scale-105"
                        >
                          <MessageCircle size={15} />
                        </a>
                      ) : null;
                    })()}
                    {nextStatus && !terminal && (
                      <button
                        disabled={pending}
                        onClick={() => startTransition(() => advanceOrder(o.id))}
                        className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1.5 text-[12px] font-semibold text-paper hover:bg-orange disabled:opacity-50"
                      >
                        {ORDER_STATUS_LABEL[nextStatus]} <ArrowRight size={13} />
                      </button>
                    )}
                    {!terminal && o.status !== "DELIVERED" && (
                      <button
                        disabled={pending}
                        onClick={() => startTransition(() => cancelOrder(o.id))}
                        aria-label="Annuler"
                        className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted hover:border-markdown hover:text-markdown disabled:opacity-50"
                      >
                        <XCircle size={15} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
