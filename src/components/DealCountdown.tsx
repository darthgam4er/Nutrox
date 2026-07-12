"use client";

import { useEffect, useState } from "react";

export default function DealCountdown() {
  const [time, setTime] = useState({ hh: "00", mm: "00", ss: "00" });

  useEffect(() => {
    function update() {
      const now = new Date();
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      const diff = endOfDay.getTime() - now.getTime();

      if (diff <= 0) {
        setTime({ hh: "00", mm: "00", ss: "00" });
        return;
      }

      const hh = Math.floor(diff / 3600000).toString().padStart(2, "0");
      const mm = Math.floor((diff % 3600000) / 60000).toString().padStart(2, "0");
      const ss = Math.floor((diff % 60000) / 1000).toString().padStart(2, "0");

      setTime({ hh, mm, ss });
    }

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[12px] font-bold tracking-wider text-amber uppercase">
      <span className="h-2 w-2 rounded-full bg-orange animate-[pulseDot_2s_infinite]" />
      DEAL DU JOUR · FIN DANS {time.hh}:{time.mm}:{time.ss}
    </span>
  );
}
