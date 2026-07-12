import type { Metadata } from "next";
import CatalogManager, { type AdminCategory, type AdminBrand } from "@/components/admin/CatalogManager";
import { adminListCategories, adminListBrands } from "@/lib/admin";

export const metadata: Metadata = { title: "Catégories & Marques — Admin" };

export default async function AdminCatalogPage() {
  const [cats, brands] = await Promise.all([adminListCategories(), adminListBrands()]);

  const categories: AdminCategory[] = cats.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    iconKey: c.iconKey,
    productCount: c._count.products,
  }));
  const brandList: AdminBrand[] = brands.map((b) => ({
    id: b.id,
    name: b.name,
    slug: b.slug,
    logoUrl: b.logoUrl,
    productCount: b._count.products,
  }));

  return (
    <div className="px-5 py-6 sm:px-8">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-extrabold text-ink">Catégories & Marques</h1>
        <p className="text-sm text-muted">
          Gérez les rayons de votre boutique et les marques. Un élément utilisé par des produits ne
          peut pas être supprimé.
        </p>
      </header>
      <CatalogManager categories={categories} brands={brandList} />
    </div>
  );
}
