import { requireAuth } from "@/lib/guards";
import { prisma } from "@/lib/db";
import { toCard } from "@/lib/queries";
import ProductCard from "@/components/ProductCard";
import { Heart } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mes Favoris — Mon Compte",
};

export default async function AccountWishlistPage() {
  const session = await requireAuth();

  const items = await prisma.wishlistItem.findMany({
    where: { userId: session.user.id },
    include: {
      product: {
        select: {
          id: true,
          slug: true,
          name: true,
          priceCents: true,
          compareAtCents: true,
          badge: true,
          ratingAvg: true,
          ratingCount: true,
          stock: true,
          brand: { select: { name: true } },
          category: { select: { iconKey: true } },
          images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
        },
      },
    },
  });

  const products = items.map((it) => {
    const p = it.product;
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      priceCents: p.priceCents,
      compareAtCents: p.compareAtCents,
      badge: p.badge,
      ratingAvg: p.ratingAvg,
      ratingCount: p.ratingCount,
      stock: p.stock,
      brandName: p.brand?.name ?? null,
      sceneKey: p.category?.iconKey ?? null,
      imageUrl: p.images[0]?.url ?? null,
    };
  });

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink tracking-tight">Mes Favoris</h1>
        <p className="text-sm text-muted">Vos articles enregistrés sur Nutrox.</p>
      </div>

      <hr className="border-line" />

      {products.length === 0 ? (
        <div className="text-center py-16 px-6 space-y-4">
          <Heart size={42} className="mx-auto text-muted opacity-40" />
          <p className="text-sm text-muted">Votre liste de favoris est vide.</p>
          <Link
            href="/"
            className="inline-block rounded-full bg-orange px-6 py-2.5 text-sm font-semibold text-paper hover:bg-orange-dark shadow-sm"
          >
            Découvrir les offres
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </div>
  );
}
