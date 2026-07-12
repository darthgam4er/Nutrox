import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle, Truck, RefreshCcw, CreditCard, Mail, Clock } from "lucide-react";
import { waLink, waDisplay, WA_MESSAGES } from "@/lib/whatsapp";
import { getWhatsappNumber } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Support & Contact",
  description: "Contactez Nutrox sur WhatsApp pour toute question sur nos produits, commandes et livraison au Maroc.",
};

const FAQ = [
  {
    q: "Comment se passe le paiement ?",
    a: "Paiement à la livraison (COD) : vous réglez en espèces à la réception de votre commande, partout au Maroc.",
  },
  {
    q: "Quels sont les délais de livraison ?",
    a: "Livraison standard sous 2 à 5 jours, ou express en 24–48h. Livraison gratuite dès 999 DH d'achat.",
  },
  {
    q: "Puis-je retourner un produit ?",
    a: "Oui, vous disposez de 14 jours pour retourner un produit non utilisé et être remboursé.",
  },
  {
    q: "Les produits sont-ils garantis ?",
    a: "Tous nos produits sont neufs et couverts par la garantie officielle du fabricant.",
  },
];

export default async function SupportPage() {
  const num = await getWhatsappNumber();
  return (
    <div className="mx-auto max-w-[1000px] px-4 py-10 sm:px-6">
      <header className="text-center">
        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-orange">
          Nous sommes là pour vous
        </span>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Support & Contact
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-sm text-muted">
          La façon la plus rapide de nous joindre, c&apos;est WhatsApp. Écrivez-nous — on répond en
          quelques minutes pendant nos horaires d&apos;ouverture.
        </p>
      </header>

      {/* WhatsApp hero card */}
      <div className="mt-8 overflow-hidden rounded-[22px] border border-line bg-gradient-to-br from-[#075E54] to-[#128C7E] p-7 text-white sm:p-9">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[#25D366]">
            <MessageCircle size={30} className="fill-white" />
          </span>
          <div className="flex-1">
            <h2 className="font-display text-2xl font-extrabold">Discutez avec nous sur WhatsApp</h2>
            <p className="mt-1 text-sm text-white/80">{waDisplay(num)}</p>
          </div>
          <a
            href={waLink(WA_MESSAGES.general, num)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-bold text-white transition-transform hover:-translate-y-0.5"
          >
            <MessageCircle size={18} /> Ouvrir WhatsApp
          </a>
        </div>
      </div>

      {/* Quick facts */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { Icon: CreditCard, t: "Paiement à la livraison", s: "Espèces à réception" },
          { Icon: Truck, t: "Livraison au Maroc", s: "Gratuite dès 999 DH" },
          { Icon: RefreshCcw, t: "Retours 14 jours", s: "Satisfait ou remboursé" },
          { Icon: Clock, t: "Horaires", s: "Lun–Sam · 9h–19h" },
        ].map(({ Icon, t, s }) => (
          <div key={t} className="rounded-[16px] border border-line bg-paper p-4">
            <Icon size={20} className="text-orange" />
            <p className="mt-2 text-[14px] font-bold text-ink">{t}</p>
            <p className="text-[12px] text-muted">{s}</p>
          </div>
        ))}
      </div>

      {/* Email fallback */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm text-muted">
        <Mail size={16} />
        Vous préférez l&apos;email ?{" "}
        <a href="mailto:support@nutrox.ma" className="font-semibold text-orange hover:underline">
          support@nutrox.ma
        </a>
      </div>

      {/* FAQ */}
      <section className="mt-12">
        <h2 className="mb-5 text-center font-display text-2xl font-extrabold text-ink">
          Questions fréquentes
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {FAQ.map((item) => (
            <div key={item.q} className="rounded-[16px] border border-line bg-paper p-5">
              <h3 className="font-display text-[15px] font-extrabold text-ink">{item.q}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink2/80">{item.a}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-muted">
          Vous ne trouvez pas votre réponse ?{" "}
          <Link href={waLink(WA_MESSAGES.general, num)} className="font-semibold text-orange hover:underline">
            Contactez-nous sur WhatsApp →
          </Link>
        </p>
      </section>
    </div>
  );
}
