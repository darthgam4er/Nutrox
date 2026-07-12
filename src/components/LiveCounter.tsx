"use client";

import { useEffect, useState } from "react";

/** Ambient "N shoppers now" ticker. Wanders around a base value on an interval. */
export default function LiveCounter({ base = 128, label }: { base?: number; label: string }) {
  const [n, setN] = useState(base);
  useEffect(() => {
    const id = setInterval(() => {
      setN((v) => {
        const delta = Math.round((Math.sin(Date.now() / 3000) * 6) + (Math.random() * 6 - 3));
        return Math.max(base - 20, Math.min(base + 40, v + delta));
      });
    }, 2500);
    return () => clearInterval(id);
  }, [base]);

  return (
    <span className="inline-flex items-center gap-2 text-sm text-paper/80">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-lime" />
      </span>
      <span className="font-mono font-bold text-lime">{n}</span> {label}
    </span>
  );
}
