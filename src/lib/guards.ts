import "server-only";
import { redirect } from "next/navigation";
import { auth } from "./auth";

/** Server-side auth gate. Use in Server Components / Server Actions.
 *  Layer 2 & 3 of the admin gate — never trust the client role. */
export async function requireAuth() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return session;
}

export async function requireAdmin() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/admin");
  if (session.user.role !== "ADMIN") redirect("/"); // authenticated but not admin
  return session;
}

/** For Server Actions: throws instead of redirecting (client shows the error). */
export async function assertAdmin() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    throw new Error("Non autorisé : accès réservé aux administrateurs.");
  }
  return session;
}
