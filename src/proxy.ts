// Next.js 16: `middleware` was renamed to `proxy` (nodejs runtime).
// Layer 1 of the 3-layer admin gate: a coarse, fast redirect for /admin.
// Authoritative role checks still happen in the admin layout + every server
// action (see src/lib/guards.ts) — the client is never trusted.
import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const user = req.auth?.user;

  const isAdminArea = pathname.startsWith("/admin");
  const isAccountArea = pathname.startsWith("/account");

  if (isAdminArea && user?.role !== "ADMIN") {
    const url = new URL("/login", req.nextUrl);
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }

  if (isAccountArea && !user) {
    const url = new URL("/login", req.nextUrl);
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*", "/account/:path*"],
};
