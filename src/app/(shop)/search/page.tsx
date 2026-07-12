import type { Metadata } from "next";
import { Suspense } from "react";
import BrowseView, { type BrowseSearchParams } from "@/components/browse/BrowseView";

type Props = { searchParams: Promise<BrowseSearchParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  return { title: q ? `Recherche : ${q}` : "Tous les produits" };
}

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : undefined;
  const deals = sp.deals === "1";

  const title = q ? `Résultats pour « ${q} »` : deals ? "Toutes les promos" : "Tous les produits";
  const subtitle = deals
    ? "Les meilleures réductions du moment, en direct du souk Nutrox."
    : "Parcourez tout le catalogue Nutrox et filtrez selon vos besoins.";

  return (
    <Suspense fallback={null}>
      <BrowseView title={title} subtitle={subtitle} q={q} searchParams={sp} />
    </Suspense>
  );
}
