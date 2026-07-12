import { requireAdmin } from "@/lib/guards";
import Sidebar from "@/components/admin/Sidebar";

// Layer 2 of the admin gate: authoritative server-side role check on every
// admin render. The proxy (layer 1) is a fast redirect; this is the real guard.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();

  return (
    <div className="flex min-h-screen flex-col bg-cream md:flex-row">
      <Sidebar adminName={session.user.name ?? session.user.email ?? "Admin"} />
      <main className="flex-1 overflow-x-hidden">{children}</main>
    </div>
  );
}
