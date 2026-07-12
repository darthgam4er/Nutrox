"use client";

import { useEffect, useRef, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { track } from "@/lib/analytics";

function TrackerInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    // Skip the admin back office — analytics are for the storefront.
    if (pathname.startsWith("/admin")) return;
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;

    track("PAGE_VIEW", {
      metadata: { path: pathname, referrer: document.referrer || null },
    });

    if (pathname === "/search") {
      const query = searchParams.get("q");
      if (query) track("SEARCH", { metadata: { query } });
    }
  }, [pathname, searchParams]);

  return null;
}

/** Fires PAGE_VIEW (and SEARCH) events on route changes. Renders nothing. */
export default function AnalyticsTracker() {
  return (
    // useSearchParams needs a Suspense boundary during prerendering.
    <Suspense fallback={null}>
      <TrackerInner />
    </Suspense>
  );
}
