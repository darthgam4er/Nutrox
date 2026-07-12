import "server-only";
import { prisma } from "./db";
import type { ProductCardData } from "@/components/ProductCard";

const CARD_SELECT = {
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
} as const;

type CardRow = {
  id: string;
  slug: string;
  name: string;
  priceCents: number;
  compareAtCents: number | null;
  badge: string | null;
  ratingAvg: number;
  ratingCount: number;
  stock: number;
  brand: { name: string } | null;
  category: { iconKey: string | null } | null;
  images: { url: string }[];
};

export function toCard(p: CardRow): ProductCardData {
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
}

export async function getCategories() {
  return prisma.category.findMany({
    where: { parentId: null },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      iconKey: true,
      _count: { select: { products: { where: { isActive: true } } } },
    },
  });
}

export async function getFeaturedProducts(limit = 8): Promise<ProductCardData[]> {
  const rows = await prisma.product.findMany({
    where: { isActive: true, isFeatured: true },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: CARD_SELECT,
  });
  return rows.map(toCard);
}

export async function getDealOfTheDay() {
  const p = await prisma.product.findFirst({
    where: { isActive: true, badge: "DEAL OF THE DAY" },
    select: {
      ...CARD_SELECT,
      description: true,
      freightOnly: true,
      category: { select: { iconKey: true, name: true, slug: true } },
    },
  });
  return p;
}

export async function getActiveBanners(slot?: string) {
  return prisma.banner.findMany({
    where: { isActive: true, ...(slot ? { slot } : {}) },
    orderBy: { position: "asc" },
  });
}

export type ProductFilters = {
  categorySlug?: string;
  brandSlugs?: string[];
  q?: string;
  maxPriceCents?: number;
  minRating?: number;
  deals?: boolean;
  sort?: "featured" | "price-asc" | "price-desc" | "rating";
};

export async function listProducts(f: ProductFilters) {
  const where: Record<string, unknown> = { isActive: true };

  if (f.categorySlug) where.category = { slug: f.categorySlug };
  if (f.brandSlugs?.length) where.brand = { slug: { in: f.brandSlugs } };
  if (f.q) {
    // SQLite `contains` is case-insensitive for ASCII by default.
    where.OR = [
      { name: { contains: f.q } },
      { description: { contains: f.q } },
      { brand: { name: { contains: f.q } } },
    ];
  }
  if (f.maxPriceCents && f.maxPriceCents > 0) where.priceCents = { lte: f.maxPriceCents };
  if (f.minRating && f.minRating > 0) where.ratingAvg = { gte: f.minRating };
  if (f.deals) where.compareAtCents = { not: null };

  const orderBy =
    f.sort === "price-asc"
      ? { priceCents: "asc" as const }
      : f.sort === "price-desc"
        ? { priceCents: "desc" as const }
        : f.sort === "rating"
          ? { ratingAvg: "desc" as const }
          : [{ isFeatured: "desc" as const }, { ratingCount: "desc" as const }];

  const rows = await prisma.product.findMany({
    where,
    orderBy,
    select: CARD_SELECT,
    take: 60,
  });
  return rows.map(toCard);
}

/** Facets for the filter sidebar: brands (+counts) and price ceiling. */
export async function getBrowseFacets(categorySlug?: string) {
  const where = categorySlug ? { isActive: true, category: { slug: categorySlug } } : { isActive: true };
  const [brands, agg] = await Promise.all([
    prisma.brand.findMany({
      where: { products: { some: where } },
      orderBy: { name: "asc" },
      select: {
        name: true,
        slug: true,
        _count: { select: { products: { where } } },
      },
    }),
    prisma.product.aggregate({ where, _max: { priceCents: true } }),
  ]);
  return { brands, maxPriceCents: agg._max.priceCents ?? 0 };
}

export async function getCategoryBySlug(slug: string) {
  return prisma.category.findUnique({ where: { slug } });
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findFirst({
    where: { slug, isActive: true },
    include: {
      brand: true,
      category: true,
      images: { orderBy: { position: "asc" } },
      specs: { orderBy: { position: "asc" } },
      reviews: {
        orderBy: { createdAt: "desc" },
        take: 8,
        include: { user: { select: { name: true } } },
      },
    },
  });
}

export async function getRelatedProducts(
  categoryId: string,
  excludeId: string,
  limit = 4,
): Promise<ProductCardData[]> {
  const rows = await prisma.product.findMany({
    where: { isActive: true, categoryId, id: { not: excludeId } },
    orderBy: { ratingCount: "desc" },
    take: limit,
    select: CARD_SELECT,
  });
  return rows.map(toCard);
}

export async function getAllProductSlugs() {
  return prisma.product.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } });
}

export async function getAllCategorySlugs() {
  return prisma.category.findMany({ select: { slug: true, updatedAt: true } });
}
