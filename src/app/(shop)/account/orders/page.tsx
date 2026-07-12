import { requireAuth } from "@/lib/guards";
import { prisma } from "@/lib/db";
import OrderCard from "./OrderCard";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mes Commandes — Mon Compte",
};

export default async function AccountOrdersPage() {
  const session = await requireAuth();

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      items: {
        include: {
          product: {
            select: {
              slug: true,
              images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
              category: { select: { iconKey: true } },
            },
          },
        },
      },
    },
  });

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink tracking-tight">Mes Commandes</h1>
        <p className="text-sm text-muted">Historique et suivi de vos commandes Nutrox.</p>
      </div>

      <hr className="border-line" />

      {orders.length === 0 ? (
        <div className="text-center py-16 px-6 space-y-4">
          <ShoppingBag size={42} className="mx-auto text-muted opacity-40" />
          <p className="text-sm text-muted">Vous n&apos;avez pas encore passé de commande.</p>
          <Link
            href="/"
            className="inline-block rounded-full bg-orange px-6 py-2.5 text-sm font-semibold text-paper hover:bg-orange-dark shadow-sm"
          >
            Découvrir les offres
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order as any} />
          ))}
        </div>
      )}
    </div>
  );
}
