"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/store/wishlist";
import { toggleWishlistAction } from "@/app/(shop)/account/actions";

export default function WishlistButton({
  productId,
  className = "",
}: {
  productId: string;
  className?: string;
}) {
  const toggleLocal = useWishlist((s) => s.toggle);
  const ids = useWishlist((s) => s.ids);
  // Avoid hydration mismatch: only reflect persisted state after mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const active = mounted && ids.includes(productId);

  const [loading, setLoading] = useState(false);

  async function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    try {
      const res = await toggleWishlistAction(productId);
      if (res && "guest" in res && res.guest) {
        // Guest user: toggle in client store
        toggleLocal(productId);
      } else if (res && !res.error) {
        // Logged in user: sync the client store with the DB state
        // If it was added to DB, make sure it's in client store. If removed, remove it.
        const isAdded = res.action === "added";
        const isInStore = ids.includes(productId);
        if (isAdded && !isInStore) {
          toggleLocal(productId);
        } else if (!isAdded && isInStore) {
          toggleLocal(productId);
        }
      }
    } catch (err) {
      console.error(err);
      // Fallback
      toggleLocal(productId);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      disabled={loading}
      aria-label={active ? "Retirer des favoris" : "Ajouter aux favoris"}
      aria-pressed={active}
      onClick={handleClick}
      className={`grid h-9 w-9 place-items-center rounded-full border border-line bg-paper/90 backdrop-blur transition-colors hover:border-orange disabled:opacity-50 ${className}`}
    >
      <Heart
        size={17}
        className={active ? "fill-orange text-orange" : "text-muted"}
        strokeWidth={2}
      />
    </button>
  );
}
