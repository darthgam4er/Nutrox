import Link from "next/link";
import { Truck, ShieldCheck, CreditCard, Phone } from "lucide-react";
import Logo from "./Logo";

const BENEFITS = [
  { Icon: Truck, title: "Livraison au Maroc", sub: "Gratuite dès 999 Dh" },
  { Icon: CreditCard, title: "Paiement à la livraison", sub: "Payez en espèces à réception" },
  { Icon: ShieldCheck, title: "Garantie officielle", sub: "Produits neufs & garantis" },
  { Icon: Phone, title: "Support 6j/7", sub: "Une équipe à votre écoute" },
];

export default function Footer({
  categories,
}: {
  categories: { name: string; slug: string }[];
}) {
  return (
    <footer className="mt-16 bg-ink text-paper">
      <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-4 border-b border-white/10 px-6 py-8 sm:grid-cols-4">
        {BENEFITS.map(({ Icon, title, sub }) => (
          <div key={title} className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10">
              <Icon size={18} />
            </span>
            <span>
              <span className="block text-[13px] font-semibold">{title}</span>
              <span className="block text-[11px] text-white/60">{sub}</span>
            </span>
          </div>
        ))}
      </div>

      <div className="mx-auto grid max-w-[1240px] gap-8 px-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo dark />
          <p className="max-w-xs text-sm text-white/60">
            Nutrox — votre boutique en ligne d&apos;électroménager et high-tech au Maroc.
            Livraison rapide, paiement à la livraison.
          </p>
        </div>

        <div>
          <h3 className="mb-3 font-mono text-[11px] font-bold uppercase tracking-wide text-white/50">
            Rayons
          </h3>
          <ul className="space-y-2 text-sm text-white/70">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`} className="hover:text-orange">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-mono text-[11px] font-bold uppercase tracking-wide text-white/50">
            Aide
          </h3>
          <ul className="space-y-2 text-sm text-white/70">
            <li><Link href="/support" className="hover:text-orange">Support</Link></li>
            <li><Link href="/account/orders" className="hover:text-orange">Suivi de commande</Link></li>
            <li><Link href="/checkout" className="hover:text-orange">Livraison & retours</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-mono text-[11px] font-bold uppercase tracking-wide text-white/50">
            Compte
          </h3>
          <ul className="space-y-2 text-sm text-white/70">
            <li><Link href="/account" className="hover:text-orange">Mon compte</Link></li>
            <li><Link href="/account/wishlist" className="hover:text-orange">Mes favoris</Link></li>
            <li><Link href="/login" className="hover:text-orange">Connexion</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 px-6 py-4">
        <p className="mx-auto max-w-[1240px] text-center text-xs text-white/40">
          © {new Date().getFullYear()} Nutrox. Tous droits réservés. Fait au Maroc 🇲🇦
        </p>
      </div>
    </footer>
  );
}
