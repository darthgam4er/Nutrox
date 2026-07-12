import type { Metadata } from "next";
import BannersManager, { type AdminBanner } from "@/components/admin/BannersManager";
import { adminListBanners } from "@/lib/admin";

export const metadata: Metadata = { title: "Bannières — Admin" };

export default async function AdminBannersPage() {
  const rows = await adminListBanners();
  const banners: AdminBanner[] = rows.map((b) => ({
    id: b.id,
    title: b.title,
    subtitle: b.subtitle,
    slot: b.slot,
    ctaLabel: b.ctaLabel,
    ctaHref: b.ctaHref,
    isActive: b.isActive,
  }));

  return (
    <div className="px-5 py-6 sm:px-8">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-extrabold text-ink">Bannières</h1>
        <p className="text-sm text-muted">Gérez les emplacements promotionnels de la page d&apos;accueil.</p>
      </header>
      <BannersManager banners={banners} />
    </div>
  );
}
