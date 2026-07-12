import type { Metadata } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk, Space_Mono } from "next/font/google";
import CartSync from "@/components/CartSync";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});
const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Nutrox — Électroménager & high-tech au Maroc",
    template: "%s | Nutrox",
  },
  description:
    "Nutrox — réfrigérateurs, TV, smartphones, laptops et audio. Livraison partout au Maroc, paiement à la livraison.",
  openGraph: { type: "website", siteName: "Nutrox", locale: "fr_MA" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${bricolage.variable} ${hanken.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-ink2">
        <CartSync />
        <AnalyticsTracker />
        {children}
      </body>
    </html>
  );
}
