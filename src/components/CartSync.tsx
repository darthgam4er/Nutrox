"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useCart, type CartLine } from "@/lib/store/cart";
import { mergeCartAction, replaceCartAction, type ServerCartLine } from "@/app/cart/actions";

const AUTH_PATHS = ["/login", "/signup"];

/**
 * Keeps the client cart (Zustand/localStorage) and the DB cart in sync for
 * logged-in users. Renders nothing.
 *
 * Merges the guest cart into the DB cart (idempotent) on first load, and
 * again right after navigating away from /login or /signup — login redirects
 * client-side, so the layout (and this component) never remounts.
 * Once authenticated, local cart changes are mirrored to the DB, debounced.
 */
export default function CartSync() {
  const pathname = usePathname();
  const prevPath = useRef<string | null>(null);
  const synced = useRef(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const cameFromAuth = prevPath.current !== null && AUTH_PATHS.includes(prevPath.current);
    const firstLoad = prevPath.current === null;
    prevPath.current = pathname;

    if (synced.current || (!firstLoad && !cameFromAuth)) return;

    let cancelled = false;

    const toPayload = (lines: Record<string, CartLine>) =>
      Object.values(lines).map((l) => ({ productId: l.id, qty: l.qty }));

    (async () => {
      try {
        const res = await mergeCartAction(toPayload(useCart.getState().lines));
        if (cancelled || !res || "error" in res || res.guest) return;
        synced.current = true;

        // Replace the local cart with the merged server truth.
        const lines: Record<string, CartLine> = {};
        for (const l of res.lines as ServerCartLine[]) lines[l.id] = { ...l };
        useCart.setState({ lines });

        // From now on, mirror local changes to the DB (debounced).
        let timer: ReturnType<typeof setTimeout> | null = null;
        let lastLines = useCart.getState().lines;
        const unsubscribe = useCart.subscribe((state) => {
          if (state.lines === lastLines) return; // ignore open/close toggles
          lastLines = state.lines;
          if (timer) clearTimeout(timer);
          timer = setTimeout(() => {
            replaceCartAction(toPayload(useCart.getState().lines)).catch(() => {});
          }, 800);
        });
        cleanupRef.current = () => {
          if (timer) clearTimeout(timer);
          unsubscribe();
        };
      } catch {
        // Network hiccup — the local cart still works; sync retries next load.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  // Tear down the store subscription when the app unmounts.
  useEffect(() => () => cleanupRef.current?.(), []);

  return null;
}
