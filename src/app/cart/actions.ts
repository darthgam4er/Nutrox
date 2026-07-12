"use server";

import { z } from "zod";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

// Cart sync — the client cart (Zustand/localStorage) is the source of truth
// for guests; once logged in, the DB cart mirrors it so it follows the user
// across devices. See CartSync.tsx for the client half.

const cartLinesSchema = z
  .array(
    z.object({
      productId: z.string().min(1),
      qty: z.number().int().min(1).max(99),
    }),
  )
  .max(100);

export type ServerCartLine = {
  id: string;
  slug: string;
  name: string;
  priceCents: number;
  image: string | null;
  scene: string | null;
  qty: number;
  stock: number;
};

type CartLinePayload = z.infer<typeof cartLinesSchema>[number];

/** Loads the user's DB cart as client-shaped lines, pruning dead products. */
async function loadCartLines(userId: string): Promise<ServerCartLine[]> {
  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: {
        include: {
          images: { orderBy: { position: "asc" }, take: 1 },
          category: { select: { iconKey: true } },
        },
      },
    },
  });

  const lines: ServerCartLine[] = [];
  const deadIds: string[] = [];
  for (const item of items) {
    const p = item.product;
    if (!p.isActive || p.stock <= 0) {
      deadIds.push(item.id);
      continue;
    }
    lines.push({
      id: p.id,
      slug: p.slug,
      name: p.name,
      priceCents: p.priceCents,
      image: p.images[0]?.url ?? null,
      scene: p.category?.iconKey ?? null,
      qty: Math.min(item.quantity, p.stock),
      stock: p.stock,
    });
  }
  if (deadIds.length) {
    await prisma.cartItem.deleteMany({ where: { id: { in: deadIds } } });
  }
  return lines;
}

/**
 * Merges the guest (localStorage) cart into the DB cart and returns the
 * merged result. Idempotent: quantities merge with max(), not sum, so a
 * repeated merge never inflates the cart.
 */
export async function mergeCartAction(data: unknown) {
  try {
    const session = await auth();
    if (!session?.user) return { guest: true as const };
    const userId = session.user.id;

    const parsed = cartLinesSchema.safeParse(data);
    const guestLines: CartLinePayload[] = parsed.success ? parsed.data : [];

    if (guestLines.length) {
      const productIds = guestLines.map((l) => l.productId);
      const [products, existing] = await Promise.all([
        prisma.product.findMany({
          where: { id: { in: productIds }, isActive: true },
          select: { id: true, stock: true },
        }),
        prisma.cartItem.findMany({
          where: { userId, productId: { in: productIds } },
          select: { productId: true, quantity: true },
        }),
      ]);
      const stockMap = new Map(products.map((p) => [p.id, p.stock]));
      const existingQty = new Map(existing.map((i) => [i.productId, i.quantity]));

      await prisma.$transaction(
        guestLines
          .filter((l) => (stockMap.get(l.productId) ?? 0) > 0)
          .map((l) => {
            const qty = Math.min(
              Math.max(l.qty, existingQty.get(l.productId) ?? 0),
              stockMap.get(l.productId)!,
            );
            return prisma.cartItem.upsert({
              where: { userId_productId: { userId, productId: l.productId } },
              create: { userId, productId: l.productId, quantity: qty },
              update: { quantity: qty },
            });
          }),
      );
    }

    return { guest: false as const, lines: await loadCartLines(userId) };
  } catch (error) {
    console.error("Cart merge failed:", error);
    return { error: "cart-merge-failed" as const };
  }
}

/** Replaces the DB cart with the client cart (called after cart changes). */
export async function replaceCartAction(data: unknown) {
  try {
    const session = await auth();
    if (!session?.user) return { guest: true as const };
    const userId = session.user.id;

    const parsed = cartLinesSchema.safeParse(data);
    if (!parsed.success) return { error: "invalid-cart" as const };
    const lines = parsed.data;

    const products = lines.length
      ? await prisma.product.findMany({
          where: { id: { in: lines.map((l) => l.productId) }, isActive: true },
          select: { id: true, stock: true },
        })
      : [];
    const stockMap = new Map(products.map((p) => [p.id, p.stock]));

    await prisma.$transaction([
      prisma.cartItem.deleteMany({ where: { userId } }),
      ...lines
        .filter((l) => (stockMap.get(l.productId) ?? 0) > 0)
        .map((l) =>
          prisma.cartItem.create({
            data: {
              userId,
              productId: l.productId,
              quantity: Math.min(l.qty, stockMap.get(l.productId)!),
            },
          }),
        ),
    ]);

    return { guest: false as const, ok: true as const };
  } catch (error) {
    console.error("Cart replace failed:", error);
    return { error: "cart-replace-failed" as const };
  }
}
