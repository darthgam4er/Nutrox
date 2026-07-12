import { requireAuth } from "@/lib/guards";
import ProfileForm from "./ProfileForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profil — Mon Compte",
};

export default async function AccountPage() {
  const session = await requireAuth();

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink tracking-tight">Mon Profil</h1>
        <p className="text-sm text-muted">Gérez les détails de votre compte Nutrox.</p>
      </div>

      <hr className="border-line" />

      <ProfileForm initialName={session.user.name || ""} email={session.user.email || ""} />
    </div>
  );
}
