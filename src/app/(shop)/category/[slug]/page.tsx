import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import BrowseView, { type BrowseSearchParams } from "@/components/browse/BrowseView";
import { getCategoryBySlug } from "@/lib/queries";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<BrowseSearchParams>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Catégorie introuvable" };
  return {
    title: category.name,
    description: category.description ?? `Achetez ${category.name} au Maroc sur Nutrox.`,
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  const sp = await searchParams;

  return (
    <Suspense fallback={null}>
      <BrowseView
        title={category.name}
        subtitle={category.description ?? `Toute la sélection ${category.name} chez Nutrox.`}
        categorySlug={slug}
        searchParams={sp}
      />
    </Suspense>
  );
}
