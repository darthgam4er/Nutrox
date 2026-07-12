"use server";

import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/guards";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

// ── Profile ────────────────────────────────────────────────────────────────

const profileUpdateSchema = z.object({
  name: z.string().min(2, "Le nom doit comporter au moins 2 caractères").max(80),
});

export type ProfileState = { ok?: boolean; error?: string };

export async function updateProfileAction(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  try {
    const session = await requireAuth();
    const name = formData.get("name") as string;

    const parsed = profileUpdateSchema.safeParse({ name });
    if (!parsed.success) {
      return { error: parsed.error.issues[0].message };
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: { name: parsed.data.name },
    });

    revalidatePath("/account");
    return { ok: true };
  } catch (error: any) {
    console.error("Profile update failed:", error);
    return { error: error.message || "Une erreur est survenue lors de la mise à jour." };
  }
}

// ── Addresses ──────────────────────────────────────────────────────────────

const addressSchema = z.object({
  id: z.string().optional(),
  fullName: z.string().min(2, "Nom complet requis").max(100),
  line1: z.string().min(5, "Adresse requise (min. 5 caractères)").max(200),
  line2: z.string().max(200).optional().nullable(),
  city: z.string().min(2, "Ville requise").max(100),
  region: z.string().min(2, "Région requise").max(100),
  postalCode: z.string().min(4, "Code postal invalide").max(20),
  phone: z.string().min(8, "Téléphone requis").max(30),
  isDefault: z.coerce.boolean(),
});

export async function saveAddressAction(data: any) {
  try {
    const session = await requireAuth();
    const parsed = addressSchema.safeParse(data);
    if (!parsed.success) {
      return { error: parsed.error.issues[0].message };
    }

    const { id, ...addr } = parsed.data;

    // If isDefault is checked, unset existing default addresses
    if (addr.isDefault) {
      await prisma.address.updateMany({
        where: { userId: session.user.id, isDefault: true },
        data: { isDefault: false },
      });
    }

    if (id) {
      // Update
      await prisma.address.update({
        where: { id, userId: session.user.id },
        data: { ...addr },
      });
    } else {
      // Create
      await prisma.address.create({
        data: {
          ...addr,
          userId: session.user.id,
        },
      });
    }

    revalidatePath("/account/addresses");
    revalidatePath("/checkout");
    return { ok: true };
  } catch (error: any) {
    console.error("Save address failed:", error);
    return { error: error.message || "Une erreur est survenue lors de l'enregistrement de l'adresse." };
  }
}

export async function deleteAddressAction(id: string) {
  try {
    const session = await requireAuth();

    await prisma.address.delete({
      where: { id, userId: session.user.id },
    });

    revalidatePath("/account/addresses");
    revalidatePath("/checkout");
    return { ok: true };
  } catch (error: any) {
    console.error("Delete address failed:", error);
    return { error: error.message || "Une erreur est survenue lors de la suppression." };
  }
}

// ── Wishlist ───────────────────────────────────────────────────────────────

export async function toggleWishlistAction(productId: string) {
  try {
    const session = await auth();
    if (!session?.user) {
      return { guest: true };
    }
    const userId = session.user.id;

    const existing = await prisma.wishlistItem.findUnique({
      where: {
        userId_productId: { userId, productId },
      },
    });

    if (existing) {
      await prisma.wishlistItem.delete({
        where: {
          userId_productId: { userId, productId },
        },
      });
      revalidatePath("/account/wishlist");
      return { guest: false, action: "removed" };
    } else {
      await prisma.wishlistItem.create({
        data: { userId, productId },
      });
      revalidatePath("/account/wishlist");
      return { guest: false, action: "added" };
    }
  } catch (error: any) {
    console.error("Toggle wishlist failed:", error);
    return { error: error.message || "Une erreur est survenue." };
  }
}
