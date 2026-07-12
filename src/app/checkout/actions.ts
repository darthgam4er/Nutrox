"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validations/checkout";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

export type CheckoutState = {
  success?: boolean;
  orderNumber?: string;
  totalCents?: number;
  deliveryDate?: string;
  error?: string;
};

export async function submitOrderAction(data: any): Promise<CheckoutState> {
  try {
    const parsed = checkoutSchema.safeParse(data);
    if (!parsed.success) {
      console.error("Validation error:", parsed.error);
      return { error: "Données de commande invalides. Veuillez vérifier le formulaire." };
    }

    const { address, shippingMethod, promoCode, items } = parsed.data;

    // Fetch and validate all products
    const productIds = items.map((it) => it.productId);
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    const productsMap = new Map(dbProducts.map((p) => [p.id, p]));

    // Check stock and status
    for (const item of items) {
      const p = productsMap.get(item.productId);
      if (!p) {
        return { error: `Produit introuvable.` };
      }
      if (!p.isActive) {
        return { error: `Le produit "${p.name}" n'est plus disponible.` };
      }
      if (p.stock < item.quantity) {
        return { error: `Stock insuffisant pour "${p.name}". Stock disponible : ${p.stock}` };
      }
    }

    // Calculate subtotal
    const subtotalCents = items.reduce((acc, item) => {
      const p = productsMap.get(item.productId)!;
      return acc + p.priceCents * item.quantity;
    }, 0);

    // Calculate discount
    const isPromoValid = promoCode?.trim().toUpperCase() === "SAVE10";
    const discountCents = isPromoValid ? Math.round(subtotalCents * 0.10) : 0;

    // Calculate shipping
    let shippingCents = 0;
    if (shippingMethod === "express") shippingCents = 2900; // 29 Dh
    if (shippingMethod === "whiteglove") shippingCents = 9900; // 99 Dh

    // Prices are TVA-inclusive (Morocco, 20%) — taxCents records the VAT
    // portion already contained in the total, it is never added on top
    const taxableCents = subtotalCents - discountCents;
    const totalCents = taxableCents + shippingCents;
    const taxCents = Math.round((totalCents * 20) / 120);

    // Auth context
    const session = await auth();
    const userId = session?.user?.id ?? null;

    // Start a database transaction to ensure order placement and stock decrement are atomic
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create address
      const createdAddress = await tx.address.create({
        data: {
          userId,
          fullName: address.fullName,
          line1: address.line1,
          line2: address.line2,
          city: address.city,
          region: address.region,
          postalCode: address.postalCode,
          phone: address.phone,
          country: "MA",
        },
      });

      // 2. Generate unique order number (sequential or date-based)
      const count = await tx.order.count();
      const orderNumber = `NTX-2026-${String(count + 1).padStart(6, "0")}`;

      // 3. Create order
      const order = await tx.order.create({
        data: {
          orderNumber,
          userId,
          status: "PENDING",
          subtotalCents,
          shippingCents,
          taxCents,
          totalCents,
          paymentMethod: "COD",
          shippingMethod,
          email: address.email,
          phone: address.phone,
          shippingAddressId: createdAddress.id,
          billingAddressId: createdAddress.id,
        },
      });

      // 4. Create order items and decrement stock
      for (const item of items) {
        const p = productsMap.get(item.productId)!;

        // Create item
        await tx.orderItem.create({
          data: {
            orderId: order.id,
            productId: p.id,
            nameSnapshot: p.name,
            priceCents: p.priceCents,
            quantity: item.quantity,
          },
        });

        // Decrement stock
        await tx.product.update({
          where: { id: p.id },
          data: {
            stock: { decrement: item.quantity },
          },
        });
      }

      return { orderNumber, orderId: order.id, totalCents };
    });

    // Write analytics event server-side
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("nx_sid")?.value ?? "server-order";
    
    try {
      await prisma.event.create({
        data: {
          type: "PURCHASE",
          sessionId,
          userId,
          orderId: result.orderId,
          valueCents: result.totalCents,
          metadata: JSON.stringify({
            orderNumber: result.orderNumber,
            promoApplied: isPromoValid,
            shippingMethod,
          }),
        },
      });
    } catch (e) {
      console.error("Failed to write purchase event:", e);
    }

    // Revalidate paths so cache updates
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/products");
    revalidatePath("/account/orders");
    revalidatePath("/");

    // Calculate delivery date representation
    const deliveryDate = shippingMethod === "express" ? "demain" : "sous 3 jours";

    return {
      success: true,
      orderNumber: result.orderNumber,
      totalCents: result.totalCents,
      deliveryDate,
    };
  } catch (error: any) {
    console.error("Checkout transaction failed:", error);
    return { error: error.message || "Une erreur interne est survenue lors de la commande." };
  }
}
