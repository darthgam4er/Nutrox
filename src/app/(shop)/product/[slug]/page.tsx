import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Star, Truck, RefreshCcw, ShieldCheck, ChevronRight, Flame, MessageCircle } from "lucide-react";
import { waLink, WA_MESSAGES } from "@/lib/whatsapp";
import { getWhatsappNumber } from "@/lib/settings";
import Gallery from "@/components/product/Gallery";
import ProductTabs from "@/components/product/ProductTabs";
import QtyAddToCart from "@/components/QtyAddToCart";
import TrackProductView from "@/components/TrackProductView";
import WishlistButton from "@/components/WishlistButton";
import ProductCard from "@/components/ProductCard";
import { getProductBySlug, getRelatedProducts } from "@/lib/queries";
import { formatMoney, discountPct } from "@/lib/money";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Produit introuvable" };
  return {
    title: p.metaTitle ?? p.name,
    description: p.metaDescription ?? p.description.slice(0, 155),
    openGraph: {
      title: p.name,
      description: p.description.slice(0, 155),
      images: p.images[0]?.url ? [p.images[0].url] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();

  const [related, waNum] = await Promise.all([
    getRelatedProducts(p.categoryId, p.id),
    getWhatsappNumber(),
  ]);
  const pct = discountPct(p.priceCents, p.compareAtCents);
  const save = (p.compareAtCents ?? 0) - p.priceCents;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    sku: p.sku,
    brand: p.brand ? { "@type": "Brand", name: p.brand.name } : undefined,
    image: p.images.map((i) => i.url),
    offers: {
      "@type": "Offer",
      priceCurrency: p.currency,
      price: (p.priceCents / 100).toFixed(2),
      availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${siteUrl}/product/${p.slug}`,
    },
    aggregateRating:
      p.ratingCount > 0
        ? { "@type": "AggregateRating", ratingValue: p.ratingAvg, reviewCount: p.ratingCount }
        : undefined,
  };

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-6 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <TrackProductView productId={p.id} />

      {/* Breadcrumb */}
      <nav className="mb-5 flex items-center gap-1.5 text-[13px] text-muted">
        <Link href="/" className="hover:text-orange">Accueil</Link>
        <ChevronRight size={14} />
        <Link href={`/category/${p.category.slug}`} className="hover:text-orange">{p.category.name}</Link>
        <ChevronRight size={14} />
        <span className="truncate text-ink2">{p.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <Gallery images={p.images} sceneKey={p.category.iconKey} name={p.name} />

        <div>
          {p.brand && (
            <span className="font-mono text-[12px] font-bold uppercase tracking-wide text-orange">
              {p.brand.name}
            </span>
          )}
          <h1 className="mt-1 font-display text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
            {p.name}
          </h1>

          <div className="mt-2 flex items-center gap-2 text-sm">
            <span className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} size={15} className={i <= Math.round(p.ratingAvg) ? "fill-amber text-amber" : "text-line"} />
              ))}
            </span>
            <span className="font-medium text-ink2">{p.ratingAvg.toFixed(1)}</span>
            <span className="text-muted">· {p.ratingCount} avis</span>
          </div>

          {/* Price */}
          <div className="mt-5 flex flex-wrap items-end gap-3">
            <span className="font-display text-[2.6rem] font-extrabold leading-none text-ink">
              {formatMoney(p.priceCents)}
            </span>
            {p.compareAtCents && (
              <span className="mb-1 text-lg text-muted line-through">{formatMoney(p.compareAtCents)}</span>
            )}
            {save > 0 && (
              <span className="mb-1.5 rounded-full bg-lime px-2.5 py-1 font-mono text-[12px] font-bold text-ink">
                Économisez {formatMoney(save)} (-{pct}%)
              </span>
            )}
          </div>
          <p className="mt-1 text-[13px] text-muted">Paiement à la livraison · TVA incluse</p>

          {/* Stock + urgency */}
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            {p.stock > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success-bg px-3 py-1 font-semibold text-success">
                <ShieldCheck size={15} /> En stock ({p.stock})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-peach px-3 py-1 font-semibold text-markdown">
                Rupture de stock
              </span>
            )}
            {p.ratingCount > 100 && (
              <span className="inline-flex items-center gap-1 text-muted">
                <Flame size={14} className="text-orange" /> Produit populaire
              </span>
            )}
          </div>

          {/* Add to cart */}
          <div className="mt-6 flex items-center gap-3">
            <div className="flex-1">
              <QtyAddToCart
                product={{
                  id: p.id,
                  slug: p.slug,
                  name: p.name,
                  priceCents: p.priceCents,
                  image: p.images[0]?.url ?? null,
                  scene: p.category.iconKey,
                  stock: p.stock,
                }}
              />
            </div>
            <WishlistButton productId={p.id} className="!h-11 !w-11" />
          </div>
          <Link
            href="/checkout"
            className="mt-3 inline-flex w-full items-center justify-center rounded-full border border-line bg-paper py-3 text-sm font-semibold text-ink hover:border-orange"
          >
            Acheter maintenant
          </Link>

          {/* Ask about this product on WhatsApp */}
          <a
            href={waLink(WA_MESSAGES.product(p.name, `${siteUrl}/product/${p.slug}`), waNum)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
          >
            <MessageCircle size={17} /> Poser une question sur WhatsApp
          </a>

          {/* Delivery tiles */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-[14px] border border-line bg-paper p-3">
              <Truck size={20} className="text-cobalt" />
              <span className="text-[13px]">
                <span className="block font-semibold text-ink">Livraison au Maroc</span>
                <span className="block text-muted">Gratuite dès 999 Dh</span>
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-[14px] border border-line bg-paper p-3">
              <RefreshCcw size={20} className="text-cobalt" />
              <span className="text-[13px]">
                <span className="block font-semibold text-ink">Retours 14 jours</span>
                <span className="block text-muted">Satisfait ou remboursé</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <ProductTabs
        description={p.description}
        specs={p.specs.map((s) => ({ label: s.label, value: s.value }))}
        reviews={p.reviews}
        ratingAvg={p.ratingAvg}
        ratingCount={p.ratingCount}
      />

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 font-display text-2xl font-extrabold text-ink">Vous aimerez aussi</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((rp) => (
              <ProductCard key={rp.id} p={rp} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
