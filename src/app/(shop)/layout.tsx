import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { getCategories } from "@/lib/queries";
import { getWhatsappNumber } from "@/lib/settings";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [categories, whatsappNumber] = await Promise.all([getCategories(), getWhatsappNumber()]);

  // Order departments like the design prototype:
  // Promos · Réfrigérateurs · TVs · Cuisine · Lavage · Smartphones · Laptops · Audio.
  const ORDER = ["fridges", "tvs", "kitchen", "laundry", "smartphones", "laptops", "audio"];
  const ordered = [...categories].sort(
    (a, b) => (ORDER.indexOf(a.slug) + 1 || 99) - (ORDER.indexOf(b.slug) + 1 || 99),
  );
  const nav = [
    { label: "Promos", href: "/search?deals=1", accent: true },
    ...ordered.map((c) => ({ label: c.name, href: `/category/${c.slug}` })),
  ];

  return (
    <>
      {/* Announcement marquee + sticky header live inside <Header/> so they can
          animate together on scroll. */}
      <Header nav={nav} />
      <main className="flex-1">{children}</main>
      <Footer categories={categories.map((c) => ({ name: c.name, slug: c.slug }))} />
      <CartDrawer />
      <WhatsAppButton number={whatsappNumber} />
    </>
  );
}
