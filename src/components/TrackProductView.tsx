"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

/** Fires a PRODUCT_VIEW event once per product-page visit. Renders nothing. */
export default function TrackProductView({ productId }: { productId: string }) {
  useEffect(() => {
    track("PRODUCT_VIEW", { productId });
  }, [productId]);

  return null;
}
