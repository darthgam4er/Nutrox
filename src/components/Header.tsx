"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Search, ShoppingCart, Heart, User, Menu, ChevronDown, Truck, Headset } from "lucide-react";
import Logo from "./Logo";
import { useCart, selectCount, selectSubtotal } from "@/lib/store/cart";
import { formatMoney } from "@/lib/money";

type NavItem = { label: string; href: string; accent?: boolean };

const MARQUEE = [
  { text: "◆ SOLDES FLASH EN COURS", cls: "font-bold text-lime" },
  { text: "Livraison gratuite dès 999 Dh", cls: "" },
  { text: "★ GARANTIE DU MEILLEUR PRIX", cls: "font-bold text-amber" },
  { text: "Paiement à la livraison partout au Maroc", cls: "" },
  { text: "↯ JUSQU'À -40% DE REMISE", cls: "font-bold text-coral" },
  { text: "Retours sous 14 jours", cls: "" },
];

function MarqueeRow() {
  return (
    <div className="flex shrink-0 items-center gap-[34px] px-[17px] py-[9px] font-mono text-[12.5px] tracking-[0.04em] whitespace-nowrap text-[#B6AB99]">
      {MARQUEE.map((m, i) => (
        <span key={i} className={m.cls}>
          {m.text}
        </span>
      ))}
    </div>
  );
}

export default function Header({ nav }: { nav: NavItem[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const count = useCart(selectCount);
  const subtotal = useCart(selectSubtotal);
  const openCart = useCart((s) => s.open);
  const [q, setQ] = useState("");
  // On scroll: collapse the marquee + department nav, shrink the bar, and flip
  // it to a dark frosted-glass look.
  const [scrolled, setScrolled] = useState(false);
  const [bump, setBump] = useState(false);

  useEffect(() => {
    // Hysteresis with a dead zone WIDER than the height the header removes when
    // it collapses (~90px: marquee + nav + padding). Collapsing/expanding
    // changes document height, and the browser's scroll-anchoring nudges the
    // scroll position by roughly that amount — if the dead zone were narrower
    // than the nudge, a single collapse could bounce the scroll back across the
    // opposite threshold and flicker forever ("glitching open/close").
    //   expand  when scrollY < 8   (essentially at the very top)
    //   collapse when scrollY > 160
    //   in between: hold current state
    // 160 − 8 = 152px dead zone ≫ ~90px collapsible height, so no anchor-nudge
    // can ever traverse it. Result: rock-stable, no oscillation anywhere.
    const handleScroll = () =>
      setScrolled((prev) => {
        const y = window.scrollY;
        return prev ? y > 8 : y > 160;
      });
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (count === 0) return;
    const frame = requestAnimationFrame(() => setBump(true));
    const timer = setTimeout(() => setBump(false), 400);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [count]);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const query = q.trim();
    router.push(query ? `/search?q=${encodeURIComponent(query)}` : "/search");
  }

  return (
    <div className="sticky top-0 z-40">
      {/* Announcement marquee — collapses to zero height on scroll */}
      <div
        className={`grid overflow-hidden bg-ink text-cream transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"
        }`}
        aria-hidden={scrolled}
      >
        <div className="overflow-hidden border-b border-[#2A231C]">
          <div className="flex w-max animate-marquee will-change-transform">
            <MarqueeRow />
            <div aria-hidden="true" className="flex">
              <MarqueeRow />
            </div>
          </div>
        </div>
      </div>

      <header
        className={`border-b transition-[background-color,box-shadow,border-color] duration-300 ${
          scrolled
            ? "border-white/10 bg-ink/80 shadow-[0_12px_36px_rgba(0,0,0,0.38)] backdrop-blur-xl"
            : "border-line bg-cream/95"
        }`}
      >
        {/* Top bar */}
        <div
          className={`mx-auto flex max-w-[1240px] flex-wrap items-center gap-3 px-4 transition-[padding] duration-300 sm:flex-nowrap sm:gap-[18px] sm:px-6 ${
            scrolled ? "py-1.5" : "py-2.5"
          }`}
        >
          {/* Logo — shrinks a touch and flips its wordmark to light on scroll */}
          <div
            className={`origin-left transition-transform duration-300 ${scrolled ? "scale-[0.88]" : "scale-100"}`}
          >
            <Logo dark={scrolled} />
          </div>

          {/* Search — shrinks in height + turns to a dark glass field on scroll */}
          <form onSubmit={submitSearch} className="relative order-3 w-full min-w-0 flex-1 basis-full sm:order-none sm:basis-0">
            <Search
              size={18}
              className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${
                scrolled ? "text-white/50" : "text-[#A89A85]"
              }`}
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Rechercher des réfrigérateurs, téléphones, TV, laptops…"
              className={`w-full rounded-full border-[1.5px] pl-11 pr-4 text-[15px] outline-none transition-all duration-300 focus:border-orange focus:shadow-[0_0_0_4px_rgba(245,80,30,0.18)] ${
                scrolled
                  ? "h-[40px] border-white/15 bg-white/10 text-cream placeholder:text-white/40"
                  : "h-[46px] border-line bg-paper text-ink placeholder:text-muted"
              }`}
              aria-label="Rechercher"
            />
          </form>

          <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
            {/* Wishlist */}
            <Link
              href="/account/wishlist"
              className={`grid h-11 w-11 place-items-center rounded-[12px] transition-colors ${
                scrolled ? "text-cream hover:bg-white/10" : "text-ink hover:bg-[#EBE1D4]"
              }`}
              aria-label="Favoris"
            >
              <Heart size={21} strokeWidth={1.8} />
            </Link>

            {/* Account */}
            <Link
              href="/account"
              className={`flex items-center gap-2.5 rounded-[12px] px-2.5 py-1.5 transition-colors max-[700px]:hidden ${
                scrolled ? "hover:bg-white/10" : "hover:bg-[#EBE1D4]"
              }`}
            >
              <User size={21} strokeWidth={1.8} className={scrolled ? "text-cream" : "text-ink"} />
              <span className="leading-tight">
                <span className={`block text-[11px] transition-colors ${scrolled ? "text-white/60" : "text-muted"}`}>
                  Bonjour
                </span>
                <span className={`block whitespace-nowrap text-[13px] font-bold transition-colors ${scrolled ? "text-cream" : "text-ink"}`}>
                  Compte &amp; commandes
                </span>
              </span>
            </Link>

            {/* Cart — orange tile pops on either background */}
            <button
              id="header-cart-tile"
              onClick={openCart}
              className={`flex items-center gap-2.5 rounded-[12px] px-2 py-1.5 transition-colors ${
                scrolled ? "hover:bg-white/10" : "hover:bg-[#EBE1D4]"
              }`}
              aria-label={`Panier, ${count} article(s)`}
            >
              <span className={`relative grid h-10 w-10 place-items-center rounded-[12px] bg-orange text-paper shadow-[0_6px_14px_rgba(245,80,30,0.32)] transition-transform duration-300 ${
                bump ? "animate-cart-pop" : ""
              }`}>
                <ShoppingCart size={19} />
                {count > 0 && (
                  <span className={`absolute -right-1.5 -top-1.5 grid h-[19px] min-w-[19px] place-items-center rounded-[10px] bg-ink px-1 font-sans text-[11px] font-bold text-paper ring-2 transition-colors ${
                    scrolled ? "ring-ink/80" : "ring-cream"
                  }`}>
                    {count}
                  </span>
                )}
              </span>
              <span className="leading-tight max-[520px]:hidden">
                <span className={`block text-left text-[11px] transition-colors ${scrolled ? "text-white/60" : "text-muted"}`}>
                  Votre panier
                </span>
                <span className={`block text-left font-display text-[15px] font-extrabold transition-colors ${scrolled ? "text-cream" : "text-ink"}`}>
                  {formatMoney(subtotal)}
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* Department nav — collapses away on scroll for a slim, compact bar */}
        <div
          className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            scrolled ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"
          }`}
          aria-hidden={scrolled}
        >
          <nav className="overflow-hidden border-t border-line">
            <div className="mx-auto flex max-w-[1240px] items-center gap-1 overflow-x-auto px-4 py-0 no-scrollbar sm:px-6">
              <Link
                href="/search"
                className="my-[7px] mr-2 inline-flex shrink-0 items-center gap-2 rounded-[10px] bg-ink px-3.5 py-[9px] text-[13.5px] font-bold text-cream transition-colors hover:bg-orange"
              >
                <Menu size={16} />
                Tous les rayons
                <ChevronDown size={13} />
              </Link>

              {nav.map((item) => {
                const active =
                  item.accent || pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`shrink-0 px-[7px] py-[15px] text-[14px] font-bold transition-colors hover:text-orange ${
                      item.accent ? "text-[#C53C13]" : active ? "text-ink" : "text-[#6E6455]"
                    } ${active ? "shadow-[inset_0_-2.5px_0_var(--color-orange)]" : ""}`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div className="ml-auto flex shrink-0 items-center gap-4 pl-4 text-[13px] font-semibold text-muted max-[900px]:hidden">
                <Link href="/account/orders" className="inline-flex items-center gap-1.5 hover:text-ink">
                  <Truck size={15} /> Suivi de commande
                </Link>
                <Link href="/support" className="inline-flex items-center gap-1.5 hover:text-ink">
                  <Headset size={15} /> Support
                </Link>
              </div>
            </div>
          </nav>
        </div>
      </header>
    </div>
  );
}
