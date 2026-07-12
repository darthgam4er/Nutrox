import { requireAuth } from "@/lib/guards";
import { prisma } from "@/lib/db";
import AddressManager from "./AddressManager";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mes Adresses — Mon Compte",
};

export default async function AccountAddressesPage() {
  const session = await requireAuth();

  const addresses = await prisma.address.findMany({
    where: { userId: session.user.id },
    orderBy: { isDefault: "desc" },
  });

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink tracking-tight">Mes Adresses</h1>
        <p className="text-sm text-muted">Gérez vos adresses de livraison pour vos commandes.</p>
      </div>

      <hr className="border-line" />

      <AddressManager initialAddresses={addresses} />
    </div>
  );
}
