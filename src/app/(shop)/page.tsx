import Link from "next/link";
import {
  Star,
  ArrowRight,
  Truck,
  CreditCard,
  RefreshCcw,
  Refrigerator,
  Tv,
  Microwave,
  WashingMachine,
  Headphones,
  Smartphone,
  Laptop,
  type LucideIcon,
} from "lucide-react";
import ProductScene from "@/components/ProductScene";
import ProductCard from "@/components/ProductCard";
import AddToCartButton from "@/components/AddToCartButton";
import LiveCounter from "@/components/LiveCounter";
import DealCountdown from "@/components/DealCountdown";
import { getFeaturedProducts, getDealOfTheDay, getCategories } from "@/lib/queries";
import { formatMoney, discountPct } from "@/lib/money";

// Bento department tiles — 1:1 with the prototype's "Shop by department":
// Fridges 2×2 (cobalt gradient, FEATURED, giant ghost icon), TVs 2×1 (coral
// gradient), Audio 2×1 (lime, ghost headphones), the rest 1×1 tinted tiles.
type BentoTile = {
  span: string;
  card: string;
  Icon: LucideIcon;
  sub: string;
  subCls: string;
  bubble?: string; // small icon chip (all except Fridges)
  ghost?: { size: number; cls: string }; // huge decorative outline icon
  featured?: boolean;
};

const BENTO_ORDER = ["fridges", "tvs", "kitchen", "laundry", "audio", "smartphones", "laptops"];

const BENTO: Record<string, BentoTile> = {
  fridges: {
    span: "col-span-2 row-span-2",
    card: "bg-[linear-gradient(155deg,#1B2470,#2C43E0)] text-white",
    Icon: Refrigerator,
    sub: "Multi-portes & froid ventilé →",
    subCls: "text-white/80",
    ghost: { size: 200, cls: "text-white/15" },
    featured: true,
  },
  tvs: {
    span: "col-span-2",
    card: "bg-[linear-gradient(150deg,#FF7A4D,#F5501E)] text-white",
    Icon: Tv,
    sub: "OLED, QLED & 4K",
    subCls: "text-white/85",
    bubble: "bg-white/20 text-white",
    ghost: { size: 130, cls: "text-white/20" },
  },
  kitchen: {
    span: "",
    card: "bg-amber text-ink",
    Icon: Microwave,
    sub: "Fours & micro-ondes",
    subCls: "text-ink/65",
    bubble: "bg-ink/10 text-ink",
  },
  laundry: {
    span: "",
    card: "bg-peri text-ink",
    Icon: WashingMachine,
    sub: "Lave-linges & sèche-linges",
    subCls: "text-muted",
    bubble: "bg-cobalt/15 text-cobalt",
  },
  audio: {
    span: "col-span-2",
    card: "bg-lime text-ink",
    Icon: Headphones,
    sub: "Casques & enceintes",
    subCls: "text-ink/65",
    bubble: "bg-ink/10 text-ink",
    ghost: { size: 130, cls: "text-ink/10" },
  },
  smartphones: {
    span: "",
    card: "bg-peach text-ink",
    Icon: Smartphone,
    sub: "5G & haut de gamme",
    subCls: "text-muted",
    bubble: "bg-orange/15 text-orange",
  },
  laptops: {
    span: "",
    card: "bg-ink text-cream",
    Icon: Laptop,
    sub: "Ultrabooks & création",
    subCls: "text-[#B6AB99]",
    bubble: "bg-white/10 text-lime",
  },
};

export default async function HomePage() {
  const [featured, deal, categories] = await Promise.all([
    getFeaturedProducts(8),
    getDealOfTheDay(),
    getCategories(),
  ]);

  const dealSave = deal ? (deal.compareAtCents ?? 0) - deal.priceCents : 0;

  return (
    <div className="w-full space-y-12 pb-16">
      {/* HERO (Full-bleed edge-to-edge) */}
      <section className="relative overflow-hidden bg-ink text-paper w-full">
        {/* Spotlights */}
        <span className="absolute -left-10 -top-20 w-[300px] h-[300px] sm:w-[560px] sm:h-[560px] bg-[radial-gradient(circle,rgba(245,80,30,0.45),transparent_62%)] filter blur-[34px] animate-floaty pointer-events-none" />
        <span className="absolute -right-8 -top-10 w-[300px] h-[300px] sm:w-[520px] sm:h-[520px] bg-[radial-gradient(circle,rgba(44,67,224,0.45),transparent_62%)] filter blur-[40px] animate-floaty pointer-events-none" style={{ animationDelay: "-2s" }} />
        <span className="absolute right-[14%] -bottom-20 w-[240px] h-[240px] sm:w-[440px] sm:h-[440px] bg-[radial-gradient(circle,rgba(255,176,32,0.35),transparent_62%)] filter blur-[38px] animate-floaty pointer-events-none" style={{ animationDelay: "-4s" }} />

        <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 pt-10 sm:pt-16 pb-12 lg:pb-16 grid items-center gap-8 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="flex">
              <DealCountdown />
            </div>

            <h1 className="font-display text-[clamp(2.2rem,5.5vw,4.4rem)] font-extrabold leading-[0.94] tracking-tighter text-paper text-wrap-balance">
              Économisez{" "}
              <span className="grad-text bg-gradient-to-r from-amber via-orange to-coral bg-clip-text text-transparent">
                {deal ? formatMoney(dealSave) : "jusqu'à -40%"}
              </span>{" "}
              sur l&apos;électroménager.
            </h1>

            <p className="max-w-md text-[15px] sm:text-[17px] text-paper/70 leading-relaxed">
              {deal
                ? deal.description
                : "Réfrigérateurs, TV, smartphones et plus — aux meilleurs prix, avec paiement à la livraison partout au Maroc."}
            </p>

            {deal && (
              <div className="flex flex-wrap items-center gap-3.5">
                <span className="font-display text-[clamp(2.4rem,5vw,3.6rem)] font-extrabold leading-none text-paper tracking-tight">
                  {formatMoney(deal.priceCents)}
                </span>
                {deal.compareAtCents && (
                  <>
                    <span className="font-mono text-muted text-lg line-through">
                      {formatMoney(deal.compareAtCents)}
                    </span>
                    <span className="bg-lime text-ink font-extrabold text-[12px] rounded-full px-3 py-1 font-display uppercase tracking-wide">
                      -{formatMoney(dealSave)}
                    </span>
                  </>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {deal ? (
                <>
                  <AddToCartButton
                    product={{
                      id: deal.id,
                      slug: deal.slug,
                      name: deal.name,
                      priceCents: deal.priceCents,
                      image: deal.images[0]?.url ?? null,
                      scene: deal.category?.iconKey ?? null,
                      stock: deal.stock,
                    }}
                    label="Ajouter au panier"
                    className="relative overflow-hidden inline-flex items-center gap-2.5 rounded-full bg-orange px-8 py-4.5 text-sm font-semibold text-paper hover:bg-orange-dark shadow-[0_14px_32px_rgba(245,80,30,0.4)] transition-transform hover:-translate-y-0.5 group cursor-pointer"
                  />
                  <Link
                    href={`/category/${deal.category?.slug ?? "fridges"}`}
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 px-8 py-4.5 text-sm font-semibold text-paper hover:bg-white/10 transition-colors"
                  >
                    Voir les {deal.category?.name ?? "rayons"} →
                  </Link>
                </>
              ) : (
                <Link
                  href="/search"
                  className="inline-flex items-center gap-2 rounded-full bg-orange px-8 py-4.5 text-sm font-semibold text-paper hover:bg-orange-dark shadow-[0_14px_32px_rgba(245,80,30,0.4)]"
                >
                  Découvrir les offres <ArrowRight size={17} />
                </Link>
              )}
            </div>
            <LiveCounter base={134} label="personnes achètent en ce moment" />
          </div>

          {/* Editorial deal card */}
          {deal && (
            <div className="relative mx-auto w-full max-w-sm">
              {dealSave > 0 && (
                <div className="absolute top-2 -right-2 z-30 bg-orange text-paper font-display font-extrabold text-[17px] px-4 py-2.5 rounded-[16px] shadow-[0_14px_30px_rgba(140,50,10,0.5)] animate-wiggle origin-bottom">
                  -{formatMoney(dealSave)}
                </div>
              )}
              <Link
                href={`/product/${deal.slug}`}
                className="group relative block overflow-hidden rounded-[26px] border border-white/10 shadow-[0_42px_90px_rgba(0,0,0,0.55)] transition-transform duration-300 hover:scale-[1.01]"
              >
                <ProductScene
                  sceneKey={deal.category?.iconKey}
                  imageUrl={deal.images[0]?.url}
                  name={deal.name}
                  alt={deal.name}
                  className="aspect-[4/5] w-full"
                  iconSize={120}
                />
                <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-paper/90 px-2.5 py-1.5 text-xs font-semibold text-ink">
                  <Star size={13} className="fill-amber text-amber" /> {deal.ratingAvg.toFixed(1)}
                </span>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/95 via-ink/40 to-transparent p-5 pt-16">
                  <p className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-lime">
                    {deal.brand?.name ?? deal.category?.name}
                  </p>
                  <p className="mt-1 font-display text-lg font-extrabold text-paper leading-snug">
                    {deal.name}
                  </p>
                  <p className="mt-1 text-[12.5px] text-paper/70 flex items-center gap-1.5">
                    <Truck size={14} className="text-coral" /> Livraison + installation gratuites
                  </p>
                </div>
              </Link>
            </div>
          )}
        </div>

        {/* Hero bottom divider strip */}
        <div className="relative border-t border-white/8 bg-black/20 backdrop-blur-sm z-20">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-6 text-[13px] sm:text-[13.5px] text-[#B6AB99]">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-lime animate-[pulseDot_2s_infinite]" />
              <strong className="text-paper font-mono">185</strong> acheteurs naviguent en ce moment
            </span>
            <span className="inline-flex items-center gap-2">
              <Star size={14} className="text-amber fill-amber" />
              Garantie d&apos;alignement de prix
            </span>
            <span className="inline-flex items-center gap-2">
              <RefreshCcw size={14} className="text-coral" />
              Retours sous 14 jours
            </span>
            <span className="inline-flex items-center gap-2">
              <Truck size={14} className="text-cobalt-light" />
              Livraison & installation gratuites
            </span>
          </div>
        </div>
      </section>

      {/* Subsequent Sections Wrapper */}
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 space-y-16">
        {/* DEPARTMENT BENTO GRID */}
        <section className="space-y-4">
          <div className="reveal flex items-end justify-between">
            <div>
              <span className="font-mono text-[11px] font-bold tracking-widest text-orange uppercase">Explorez</span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-ink tracking-tight mt-1">Nos rayons</h2>
            </div>
            <Link href="/search" className="text-sm font-semibold text-orange hover:underline">
              Tout voir →
            </Link>
          </div>

          <div className="reveal-late grid grid-cols-2 gap-3.5 auto-rows-[132px] lg:grid-cols-6">
            {BENTO_ORDER.map((slug) => {
              const c = categories.find((x) => x.slug === slug);
              const b = BENTO[slug];
              if (!c || !b) return null;
              const { Icon } = b;
              return (
                <Link
                  key={slug}
                  href={`/category/${slug}`}
                  className={`group relative flex flex-col items-start justify-between overflow-hidden rounded-[22px] p-5 text-left transition-transform duration-200 hover:-translate-y-1 ${b.card} ${b.span}`}
                >
                  {/* Giant decorative outline icon (prototype style) */}
                  {b.ghost && (
                    <span
                      className={`pointer-events-none absolute -bottom-7 -right-7 transition-transform duration-300 group-hover:scale-105 ${b.ghost.cls}`}
                    >
                      <Icon size={b.ghost.size} strokeWidth={1} />
                    </span>
                  )}

                  {b.featured ? (
                    <span className="relative font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-lime">
                      À l&apos;affiche
                    </span>
                  ) : (
                    <span className={`relative grid h-9 w-9 place-items-center rounded-[11px] ${b.bubble}`}>
                      <Icon size={20} strokeWidth={1.8} />
                    </span>
                  )}

                  <span className="relative flex flex-col gap-1">
                    <span
                      className={`font-display font-extrabold leading-none tracking-tight ${
                        b.featured ? "text-[26px]" : "text-xl"
                      }`}
                    >
                      {c.name}
                    </span>
                    <span className={`text-[12.5px] font-medium line-clamp-1 ${b.subCls}`}>{b.sub}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* FEATURED */}
        <section className="space-y-4">
          <div className="reveal flex items-end justify-between">
            <div>
              <span className="font-mono text-[11px] font-bold tracking-widest text-orange uppercase">Sélection</span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-ink tracking-tight mt-1">Offres recommandées</h2>
            </div>
            <Link href="/search" className="text-sm font-semibold text-orange hover:underline">
              Voir plus →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {featured.map((p) => (
              <div key={p.id} className="reveal">
                <ProductCard p={p} />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* BRAND SCROLLING MARQUEE (Full-bleed) */}
      <section className="overflow-hidden py-6 w-full bg-paper/50 border-y border-line">
        <p className="mx-auto max-w-[1240px] px-4 sm:px-6 mb-4 font-mono text-[11px] font-bold tracking-widest text-muted uppercase">
          Les plus grandes marques chez Nutrox
        </p>
        <div className="flex w-max animate-marquee gap-3.5">
          <div className="flex gap-3.5 pr-3.5">
            {[
              { name: "ArcticPro", bg: "bg-paper text-ink border border-line" },
              { name: "ChillMax", bg: "bg-cobalt text-paper" },
              { name: "NovaCook", bg: "bg-paper text-ink border border-line" },
              { name: "PureWash", bg: "bg-amber text-ink" },
              { name: "Vivid", bg: "bg-paper text-ink border border-line" },
              { name: "Pulse", bg: "bg-orange text-paper" },
              { name: "Forge", bg: "bg-paper text-ink border border-line" },
              { name: "Boom", bg: "bg-lime text-ink" },
            ].map((brand, i) => (
              <span
                key={i}
                className={`rounded-full px-7 py-3 font-display text-lg sm:text-xl font-bold tracking-tight whitespace-nowrap ${brand.bg}`}
              >
                {brand.name}
              </span>
            ))}
          </div>
          <div className="flex gap-3.5 pr-3.5" aria-hidden="true">
            {[
              { name: "ArcticPro", bg: "bg-paper text-ink border border-line" },
              { name: "ChillMax", bg: "bg-cobalt text-paper" },
              { name: "NovaCook", bg: "bg-paper text-ink border border-line" },
              { name: "PureWash", bg: "bg-amber text-ink" },
              { name: "Vivid", bg: "bg-paper text-ink border border-line" },
              { name: "Pulse", bg: "bg-orange text-paper" },
              { name: "Forge", bg: "bg-paper text-ink border border-line" },
              { name: "Boom", bg: "bg-lime text-ink" },
            ].map((brand, i) => (
              <span
                key={i + "-dup"}
                className={`rounded-full px-7 py-3 font-display text-lg sm:text-xl font-bold tracking-tight whitespace-nowrap ${brand.bg}`}
              >
                {brand.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* PROMO CARDS (Wrapped) */}
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <section className="grid gap-4 sm:grid-cols-2">
          {/* Financing Card */}
          <div className="reveal relative overflow-hidden bg-gradient-to-br from-cobalt to-[#1A2494] text-paper rounded-[26px] p-8 md:p-10 flex flex-col justify-between items-start min-h-[240px]">
            <span className="absolute right-[-40px] top-[-50px] w-64 h-64 bg-[radial-gradient(circle,rgba(91,114,255,0.7),transparent_65%)] filter blur-md animate-floaty pointer-events-none" />
            <div>
              <span className="font-mono text-[11px] font-bold tracking-widest text-lime uppercase">
                Financement flexible
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold leading-[1.05] tracking-tight mt-3">
                0% de TAEG sur<br />12 mois
              </h3>
              <p className="text-[14.5px] text-paper/85 max-w-sm mt-3.5">
                Pour toute commande de plus de 9 999 Dh avec notre partenaire de financement.
              </p>
            </div>
            <Link
              href="/support"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-paper px-5 py-2.5 text-[13.5px] font-bold text-cobalt hover:scale-[1.02] active:scale-[0.98] transition-transform"
            >
              Voir les conditions →
            </Link>
          </div>

          {/* Trade-in Card */}
          <div className="reveal-late relative overflow-hidden bg-ink text-paper rounded-[26px] p-8 md:p-10 flex flex-col justify-between items-start min-h-[240px]">
            <span className="absolute right-[-50px] bottom-[-60px] w-64 h-64 bg-[radial-gradient(circle,rgba(255,176,32,0.4),transparent_65%)] filter blur-md animate-floaty pointer-events-none" style={{ animationDelay: "-3s" }} />
            <div>
              <span className="font-mono text-[11px] font-bold tracking-widest text-amber uppercase">
                Reprise & Économie
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold leading-[1.05] tracking-tight mt-3">
                Jusqu&apos;à 4 000 Dh de<br />reprise pour vos appareils
            </h3>
              <p className="text-[14.5px] text-paper/70 max-w-sm mt-3.5">
                Échangez votre ancien smartphone, laptop ou TV contre un crédit immédiat.
              </p>
            </div>
            <Link
              href="/support"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber px-5 py-2.5 text-[13.5px] font-bold text-ink hover:scale-[1.02] active:scale-[0.98] transition-transform"
            >
              Estimer ma reprise →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
