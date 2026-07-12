import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import CheckoutClient from "./CheckoutClient";

export const metadata: Metadata = {
  title: "Paiement sécurisé",
  description: "Finalisez votre commande sur Nutrox.",
};

export default async function CheckoutPage() {
  const session = await auth();

  let savedAddresses: any[] = [];
  if (session?.user?.id) {
    savedAddresses = await prisma.address.findMany({
      where: { userId: session.user.id },
      orderBy: { isDefault: "desc" },
    });
  }

  return <CheckoutClient savedAddresses={savedAddresses} session={session} />;
}
