import type { Metadata } from "next";
import SettingsForm from "@/components/admin/SettingsForm";
import { getWhatsappNumber } from "@/lib/settings";
import { waDisplay } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Paramètres — Admin" };

export default async function AdminSettingsPage() {
  const whatsappNumber = await getWhatsappNumber();

  return (
    <div className="px-5 py-6 sm:px-8">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-extrabold text-ink">Paramètres</h1>
        <p className="text-sm text-muted">
          Numéro actuel : <span className="font-mono font-semibold text-ink">{waDisplay(whatsappNumber)}</span>
        </p>
      </header>
      <SettingsForm whatsappNumber={whatsappNumber} />
    </div>
  );
}
