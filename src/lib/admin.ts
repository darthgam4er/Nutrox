import "server-only";
import { prisma } from "./db";

const FUNNEL_STAGES = ["PAGE_VIEW", "PRODUCT_VIEW", "ADD_TO_CART", "BEGIN_CHECKOUT", "PURCHASE"] as const;

export type FunnelStage = { type: (typeof FUNNEL_STAGES)[number]; sessions: number };

/** Conversion funnel over the last 30 days: unique sessions per stage.
 *  Aggregated in JS (Prisma has no count-distinct in groupBy; SQLite/PG portable). */
export async function getFunnelStats(): Promise<FunnelStage[]> {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const events = await prisma.event.findMany({
    where: { type: { in: [...FUNNEL_STAGES] }, createdAt: { gte: since } },
    select: { type: true, sessionId: true },
  });

  const stageSessions = new Map<string, Set<string>>(FUNNEL_STAGES.map((t) => [t, new Set()]));
  for (const e of events) stageSessions.get(e.type)?.add(e.sessionId);

  return FUNNEL_STAGES.map((type) => ({ type, sessions: stageSessions.get(type)!.size }));
}

/** Dashboard KPIs computed from real order/catalog data. */
export async function getDashboardStats() {
  const [orderAgg, orderCount, paidCount, productCount, lowStock, customerCount, recentOrders, topProducts] =
    await Promise.all([
      prisma.order.aggregate({
        _sum: { totalCents: true },
        where: { status: { in: ["CONFIRMED", "FULFILLING", "SHIPPED", "DELIVERED"] } },
      }),
      prisma.order.count(),
      prisma.order.count({ where: { status: { in: ["CONFIRMED", "FULFILLING", "SHIPPED", "DELIVERED"] } } }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.product.count({ where: { isActive: true, stock: { lte: 10 } } }),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        select: { id: true, orderNumber: true, email: true, totalCents: true, status: true, createdAt: true },
      }),
      prisma.product.findMany({
        orderBy: { ratingCount: "desc" },
        take: 5,
        select: { id: true, name: true, priceCents: true, stock: true, ratingCount: true, ratingAvg: true },
      }),
    ]);

  return {
    revenueCents: orderAgg._sum.totalCents ?? 0,
    orderCount,
    paidCount,
    conversion: orderCount > 0 ? Math.round((paidCount / orderCount) * 100) : 0,
    productCount,
    lowStock,
    customerCount,
    recentOrders,
    topProducts,
  };
}

export async function adminListProducts() {
  return prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      brand: { select: { name: true } },
      category: { select: { name: true } },
      images: { select: { url: true } },
    },
  });
}

export async function adminGetProduct(id: string) {
  return prisma.product.findUnique({ where: { id } });
}

export async function adminListOrders() {
  return prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });
}

export async function adminListBanners() {
  return prisma.banner.findMany({ orderBy: [{ slot: "asc" }, { position: "asc" }] });
}

export async function adminListCategories() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      iconKey: true,
      _count: { select: { products: true } },
    },
  });
}

export async function adminListBrands() {
  return prisma.brand.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      logoUrl: true,
      _count: { select: { products: true } },
    },
  });
}

/** Customers with lifetime order count + spend (paid orders only). */
export async function adminListCustomers() {
  const users = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
  });

  // Lifetime spend per user across non-cancelled orders.
  const spend = await prisma.order.groupBy({
    by: ["userId"],
    where: { userId: { not: null }, status: { in: ["CONFIRMED", "FULFILLING", "SHIPPED", "DELIVERED"] } },
    _sum: { totalCents: true },
  });
  const spendMap = new Map(spend.map((s) => [s.userId, s._sum.totalCents ?? 0]));

  return users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    createdAt: u.createdAt,
    orderCount: u._count.orders,
    spentCents: spendMap.get(u.id) ?? 0,
  }));
}
