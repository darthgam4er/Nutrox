import type { Metadata } from "next";
import ProductsTable, { type AdminProduct } from "@/components/admin/ProductsTable";
import { adminListProducts } from "@/lib/admin";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Produits — Admin" };

export default async function AdminProductsPage() {
  const [rows, categories, brands] = await Promise.all([
    adminListProducts(),
    prisma.category.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.brand.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);

  const products: AdminProduct[] = rows.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    priceCents: p.priceCents,
    compareAtCents: p.compareAtCents,
    stock: p.stock,
    isActive: p.isActive,
    isFeatured: p.isFeatured,
    badge: p.badge,
    brandName: p.brand?.name ?? null,
    categoryName: p.category.name,
    imageUrl: p.images[0]?.url ?? null,
    description: p.description,
    categoryId: p.categoryId,
    brandId: p.brandId,
  }));

  return (
    <div className="px-5 py-6 sm:px-8">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-extrabold text-ink">Produits</h1>
        <p className="text-sm text-muted">
          {products.length} produits · gérez le catalogue, modifiez les images, les textes, les prix et plus encore.
        </p>
      </header>
      <ProductsTable products={products} categories={categories} brands={brands} />
    </div>
  );
}
