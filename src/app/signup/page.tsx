import Link from "next/link";
import type { Metadata } from "next";
import Logo from "@/components/Logo";
import SignupForm from "./SignupForm";

export const metadata: Metadata = { title: "Créer un compte" };

export default function SignupPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-10">
      <div className="mb-6">
        <Logo />
      </div>
      <div className="w-full max-w-md rounded-[22px] border border-line bg-paper p-7 shadow-[0_18px_44px_rgba(60,42,24,0.10)]">
        <h1 className="font-display text-2xl font-extrabold text-ink">Créer un compte</h1>
        <p className="mb-5 mt-1 text-sm text-muted">
          Suivez vos commandes et enregistrez vos favoris chez Nutrox.
        </p>

        <SignupForm />

        <p className="mt-5 text-center text-[13px] text-muted">
          Déjà client ?{" "}
          <Link href="/login" className="font-semibold text-orange hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
      <Link href="/" className="mt-6 text-[13px] text-muted hover:text-orange">
        ← Retour à la boutique
      </Link>
    </div>
  );
}
