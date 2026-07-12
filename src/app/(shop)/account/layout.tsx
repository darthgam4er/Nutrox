import { requireAuth } from "@/lib/guards";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { User, ShoppingBag, MapPin, Heart, LogOut } from "lucide-react";
import { logoutAction } from "@/app/login/actions";

type AccountLayoutProps = {
  children: React.ReactNode;
};

export default async function AccountLayout({ children }: AccountLayoutProps) {
  const session = await requireAuth();

  // Fetch counts for orders and wishlist items
  const [orderCount, wishlistCount] = await Promise.all([
    prisma.order.count({ where: { userId: session.user.id } }),
    prisma.wishlistItem.count({ where: { userId: session.user.id } }),
  ]);

  const navItems = [
    { label: "Mon Profil", href: "/account", Icon: User },
    { label: "Mes Commandes", href: "/account/orders", Icon: ShoppingBag, badge: orderCount > 0 ? orderCount : undefined },
    { label: "Mes Adresses", href: "/account/addresses", Icon: MapPin },
    { label: "Favoris", href: "/account/wishlist", Icon: Heart, badge: wishlistCount > 0 ? wishlistCount : undefined },
  ];

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6">
      <div className="grid gap-8 md:grid-cols-[250px_1fr] items-start">
        {/* Sidebar Nav */}
        <aside className="sticky top-24 rounded-card border border-line bg-paper p-5 space-y-6">
          <div className="border-b border-line pb-4">
            <p className="text-xs text-muted font-semibold uppercase tracking-wider">Mon compte</p>
            <h2 className="font-display text-lg font-extrabold text-ink truncate mt-0.5">
              {session.user.name || "Utilisateur"}
            </h2>
            <p className="text-xs text-muted truncate mt-0.5">{session.user.email}</p>
          </div>

          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink2 transition-all duration-150 hover:bg-cream/50 hover:text-orange"
              >
                <item.Icon size={17} className="text-muted shrink-0" />
                <span className="flex-1">{item.label}</span>
                {item.badge !== undefined && (
                  <span className="rounded-full bg-orange px-2 py-0.5 font-mono text-[10px] font-bold text-paper">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}

            <form action={logoutAction} className="border-t border-line mt-2 pt-2">
              <button
                type="submit"
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-markdown transition-all duration-150 hover:bg-peach/30"
              >
                <LogOut size={17} className="shrink-0" />
                <span>Se déconnecter</span>
              </button>
            </form>
          </nav>
        </aside>

        {/* Content Area */}
        <main className="min-w-0 bg-paper border border-line rounded-card p-6 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
