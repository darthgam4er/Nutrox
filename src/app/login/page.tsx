import Link from "next/link";
import type { Metadata } from "next";
import Logo from "@/components/Logo";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Connexion" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-10">
      <div className="mb-6">
        <Logo />
      </div>
      <div className="w-full max-w-md rounded-[22px] border border-line bg-paper p-7 shadow-[0_18px_44px_rgba(60,42,24,0.10)]">
        <h1 className="font-display text-2xl font-extrabold text-ink">Connexion</h1>
        <p className="mb-5 mt-1 text-sm text-muted">Accédez à votre compte Nutrox.</p>

        <LoginForm callbackUrl={callbackUrl ?? "/"} />

        <p className="mt-5 text-center text-[13px] text-muted">
          Pas encore de compte ?{" "}
          <Link href="/signup" className="font-semibold text-orange hover:underline">
            Créer un compte
          </Link>
          {" · "}
          <Link href="/" className="font-semibold text-ink hover:underline">
            Continuer en invité
          </Link>
        </p>

        <div className="mt-5 rounded-xl bg-cream p-3 text-center text-[12px] text-muted">
          <span className="font-semibold text-ink2">Démo :</span> admin@nutrox.ma / admin123
        </div>
      </div>
      <Link href="/" className="mt-6 text-[13px] text-muted hover:text-orange">
        ← Retour à la boutique
      </Link>
    </div>
  );
}
