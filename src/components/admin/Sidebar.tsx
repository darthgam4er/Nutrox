"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Megaphone,
  Layers,
  Users,
  Store,
  Settings,
  LogOut,
} from "lucide-react";
import { logoutAction } from "@/app/login/actions";
import { NutroxMark } from "@/components/Logo";

const NAV = [
  { href: "/admin", label: "Tableau de bord", Icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Produits", Icon: Package },
  { href: "/admin/categories", label: "Catégories & Marques", Icon: Layers },
  { href: "/admin/orders", label: "Commandes", Icon: ShoppingBag },
  { href: "/admin/customers", label: "Clients", Icon: Users },
  { href: "/admin/banners", label: "Bannières", Icon: Megaphone },
  { href: "/admin/settings", label: "Paramètres", Icon: Settings },
];

export default function Sidebar({ adminName }: { adminName: string }) {
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col bg-[#1a140f] text-[#c2b6a2] md:h-screen md:w-60 md:sticky md:top-0">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <NutroxMark size={36} />
        <span className="font-display text-lg font-extrabold text-white">Nutr<span className="text-orange">o</span>x <span className="font-normal text-[#c2b6a2]">Admin</span></span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
        {NAV.map(({ href, label, Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                active ? "bg-admin-accent text-white" : "hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={18} /> {label}
            </Link>
          );
        })}

        <Link
          href="/"
          className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-white/5 hover:text-white"
        >
          <Store size={18} /> Voir la boutique
        </Link>
      </nav>

      <div className="border-t border-white/10 px-4 py-4">
        <p className="mb-2 truncate text-[12px] text-white/50">{adminName}</p>
        <form action={logoutAction}>
          <button className="flex w-full items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm font-semibold text-white/80 hover:bg-white/10">
            <LogOut size={16} /> Déconnexion
          </button>
        </form>
      </div>
    </aside>
  );
}
