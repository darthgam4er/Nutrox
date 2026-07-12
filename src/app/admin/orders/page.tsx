import type { Metadata } from "next";
import OrdersTable, { type AdminOrder } from "@/components/admin/OrdersTable";
import { adminListOrders } from "@/lib/admin";

export const metadata: Metadata = { title: "Commandes — Admin" };

export default async function AdminOrdersPage() {
  const rows = await adminListOrders();
  const orders: AdminOrder[] = rows.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    email: o.email,
    itemCount: o.items.reduce((n, it) => n + it.quantity, 0),
    totalCents: o.totalCents,
    status: o.status,
    paymentMethod: o.paymentMethod,
    phone: o.phone,
    createdAt: o.createdAt.toLocaleDateString("fr-MA"),
  }));

  return (
    <div className="px-5 py-6 sm:px-8">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-extrabold text-ink">Commandes</h1>
        <p className="text-sm text-muted">
          Faites avancer chaque commande dans le flux de traitement (paiement à la livraison).
        </p>
      </header>
      <OrdersTable orders={orders} />
    </div>
  );
}
