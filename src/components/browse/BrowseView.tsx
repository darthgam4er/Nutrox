import { SlidersHorizontal, SearchX } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import FilterSidebar, { SortPills, ActiveChips } from "./FilterControls";
import { listProducts, getBrowseFacets, type ProductFilters } from "@/lib/queries";

function asArray(v: string | string[] | undefined): string[] {
  if (!v) return [];
  return Array.isArray(v) ? v : [v];
}

export type BrowseSearchParams = { [k: string]: string | string[] | undefined };

export default async function BrowseView({
  title,
  subtitle,
  categorySlug,
  q,
  searchParams,
}: {
  title: string;
  subtitle: string;
  categorySlug?: string;
  q?: string;
  searchParams: BrowseSearchParams;
}) {
  const brandSlugs = asArray(searchParams.brand);
  const maxPriceCents = Number(searchParams.maxPrice) || undefined;
  const minRating = Number(searchParams.rating) || undefined;
  const sort = (searchParams.sort as ProductFilters["sort"]) || "featured";
  const deals = searchParams.deals === "1";

  const [products, facets] = await Promise.all([
    listProducts({ categorySlug, brandSlugs, q, maxPriceCents, minRating, sort, deals }),
    getBrowseFacets(categorySlug),
  ]);

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-6 sm:px-6">
      {/* Hero banner */}
      <div className="mb-6 overflow-hidden rounded-[22px] bg-gradient-to-br from-ink to-ink2 px-6 py-8 text-paper sm:px-10">
        <p className="font-mono text-[11px] font-bold uppercase tracking-wide text-lime">
          {products.length} produit{products.length !== 1 ? "s" : ""}
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-1 max-w-xl text-sm text-paper/70">{subtitle}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
        {/* Sidebar */}
        <aside className="lg:sticky lg:top-32 lg:self-start">
          <div className="mb-3 flex items-center gap-2 font-display text-lg font-extrabold text-ink">
            <SlidersHorizontal size={18} /> Filtres
          </div>
          <FilterSidebar brands={facets.brands} maxPriceCents={facets.maxPriceCents} />
        </aside>

        {/* Grid */}
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <ActiveChips brands={facets.brands} />
            <SortPills />
          </div>

          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-[22px] border border-line bg-paper py-20 text-center">
              <SearchX size={40} className="text-muted" />
              <p className="font-display text-lg font-extrabold text-ink">Aucun produit trouvé</p>
              <p className="max-w-sm text-sm text-muted">
                Essayez d&apos;élargir vos filtres ou de modifier votre recherche.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {products.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
