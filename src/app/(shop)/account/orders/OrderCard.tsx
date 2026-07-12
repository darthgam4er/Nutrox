"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Package, Truck, Calendar, MapPin, Receipt, Check } from "lucide-react";
import { formatMoney } from "@/lib/money";
import ProductScene from "@/components/ProductScene";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/enums";

type OrderItemData = {
  id: string;
  nameSnapshot: string;
  priceCents: number;
  quantity: number;
  productId: string | null;
  product?: {
    slug: string;
    category: { iconKey: string | null } | null;
    images: { url: string }[];
  } | null;
};

type OrderData = {
  id: string;
  orderNumber: string;
  status: string;
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  paymentMethod: string;
  shippingMethod: string | null;
  trackingNumber: string | null;
  carrier: string | null;
  shippedAt: Date | null;
  deliveredAt: Date | null;
  createdAt: Date;
  items: OrderItemData[];
};

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-amber/20 text-[#9a6a00]",
  CONFIRMED: "bg-peri text-cobalt",
  FULFILLING: "bg-peri text-cobalt",
  SHIPPED: "bg-peach text-orange",
  DELIVERED: "bg-success-bg text-success",
  CANCELLED: "bg-line text-muted",
  REFUNDED: "bg-line text-muted",
};

const TIMELINE_STEPS = [
  { status: "PENDING", label: "Commande passée", desc: "Votre commande est enregistrée." },
  { status: "CONFIRMED", label: "Confirmée", desc: "La commande est validée." },
  { status: "FULFILLING", label: "Préparation", desc: "Vos articles sont en cours d'emballage." },
  { status: "SHIPPED", label: "Expédiée", desc: "Le colis est en route." },
  { status: "DELIVERED", label: "Livrée", desc: "Le colis a été remis." },
];

export default function OrderCard({ order }: { order: OrderData }) {
  const [expanded, setExpanded] = useState(false);

  const formattedDate = new Date(order.createdAt).toLocaleDateString("fr-MA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const getStepIndex = (status: string) => {
    return TIMELINE_STEPS.findIndex((s) => s.status === status);
  };

  const currentStepIdx = getStepIndex(order.status);
  const isCancelled = order.status === "CANCELLED" || order.status === "REFUNDED";

  const handlePrintInvoice = () => {
    window.print();
  };

  return (
    <div className="rounded-2xl border border-line bg-paper overflow-hidden transition-all duration-200">
      {/* Header Info */}
      <div className="bg-cream/20 p-4 sm:p-5 border-b border-line flex flex-wrap justify-between items-center gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs text-muted uppercase tracking-wider">Commande</p>
          <h3 className="font-mono text-sm font-bold text-ink">{order.orderNumber}</h3>
        </div>
        <div className="space-y-1">
          <p className="font-mono text-xs text-muted uppercase tracking-wider">Date</p>
          <p className="text-sm font-medium text-ink2">{formattedDate}</p>
        </div>
        <div className="space-y-1">
          <p className="font-mono text-xs text-muted uppercase tracking-wider">Total</p>
          <p className="text-sm font-bold text-ink">{formatMoney(order.totalCents)}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[order.status] ?? ""}`}>
            {ORDER_STATUS_LABEL[order.status as OrderStatus] ?? order.status}
          </span>
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs font-bold text-orange hover:text-orange-dark ml-2"
          >
            {expanded ? (
              <>
                <span>Masquer</span>
                <ChevronUp size={15} />
              </>
            ) : (
              <>
                <span>Suivre</span>
                <ChevronDown size={15} />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Item List */}
      <div className="p-4 sm:p-5 divide-y divide-line">
        {order.items.map((item) => (
          <div key={item.id} className="flex gap-4 py-3 first:pt-0 last:pb-0 items-center">
            <ProductScene
              sceneKey={item.product?.category?.iconKey}
              imageUrl={item.product?.images[0]?.url}
              alt={item.nameSnapshot}
              className="h-12 w-12 rounded-xl shrink-0"
              iconSize={20}
            />
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-ink line-clamp-1">{item.nameSnapshot}</h4>
              <p className="text-xs text-muted mt-0.5">
                Quantité : {item.quantity} · {formatMoney(item.priceCents)}
              </p>
            </div>
            <span className="font-mono text-xs font-bold text-ink shrink-0">
              {formatMoney(item.priceCents * item.quantity)}
            </span>
          </div>
        ))}
      </div>

      {/* Expanded Fulfillment Timeline */}
      {expanded && (
        <div className="bg-cream/10 p-5 sm:p-6 border-t border-line space-y-6 animate-fade-up">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h4 className="font-display text-sm font-extrabold text-ink">Suivi de la livraison</h4>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrintInvoice}
                className="inline-flex items-center gap-1 text-xs font-bold text-muted hover:text-ink hover:underline"
              >
                <Receipt size={14} /> Facture
              </button>
            </div>
          </div>

          {isCancelled ? (
            <div className="rounded-xl border border-line bg-peach/20 p-4 text-xs font-semibold text-markdown">
              Cette commande a été annulée ou remboursée.
            </div>
          ) : (
            <div className="relative pl-6 sm:pl-0 sm:flex sm:justify-between items-start gap-4">
              {/* Vertical line (Mobile) / Horizontal line (Desktop) */}
              <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-line sm:hidden" />
              <div className="absolute left-1/12 right-1/12 top-3 h-0.5 bg-line hidden sm:block z-0" />

              {TIMELINE_STEPS.map((s, idx) => {
                const stepIdx = getStepIndex(s.status);
                const isDone = currentStepIdx >= stepIdx;
                const isCurrent = currentStepIdx === stepIdx;

                return (
                  <div
                    key={s.status}
                    className="relative flex sm:flex-col sm:items-center sm:text-center gap-4 sm:gap-2 flex-1 pb-6 sm:pb-0 z-10"
                  >
                    <span
                      className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-bold transition-all duration-200 shrink-0 ${
                        isDone
                          ? "bg-success text-paper shadow-sm"
                          : "border border-line bg-paper text-muted"
                      }`}
                    >
                      {isDone ? <Check size={12} strokeWidth={3} /> : idx + 1}
                    </span>
                    <div className="space-y-0.5">
                      <span
                        className={`block text-xs font-bold ${
                          isCurrent ? "text-orange" : isDone ? "text-ink" : "text-muted"
                        }`}
                      >
                        {s.label}
                      </span>
                      <span className="block text-[10.5px] text-muted leading-tight sm:max-w-[120px] mx-auto">
                        {s.status === "SHIPPED" && order.trackingNumber && isDone ? (
                          <>
                            {s.desc}
                            <span className="block font-mono text-[9.5px] font-bold text-ink mt-0.5">
                              {order.carrier} : {order.trackingNumber}
                            </span>
                          </>
                        ) : s.status === "DELIVERED" && order.deliveredAt && isDone ? (
                          <>
                            Livré le{" "}
                            {new Date(order.deliveredAt).toLocaleDateString("fr-MA", {
                              day: "numeric",
                              month: "short",
                            })}
                          </>
                        ) : (
                          s.desc
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Shipping Details */}
          {!isCancelled && (
            <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-line text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-ink2">
                  <MapPin size={13} className="text-muted" /> Adresse de livraison
                </div>
                <p className="text-muted leading-relaxed pl-4.5">
                  Mode : {order.shippingMethod === "express" ? "Express (29 Dh)" : order.shippingMethod === "whiteglove" ? "Premium (99 Dh)" : "Standard (Gratuit)"}
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-ink2">
                  <Package size={13} className="text-muted" /> Paiement
                </div>
                <p className="text-muted leading-relaxed pl-4.5">
                  Espèces à la livraison (COD) · En attente de réception
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
