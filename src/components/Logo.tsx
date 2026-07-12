import Link from "next/link";

/**
 * Nutrox logomark — a bold "N" letterform inside a gradient squircle,
 * conveying speed and trust for e-commerce.
 */
function NutroxMark({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="nx-bg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF6B35" />
          <stop offset="100%" stopColor="#E03A0A" />
        </linearGradient>
      </defs>
      {/* Squircle background */}
      <rect width="40" height="40" rx="11" fill="url(#nx-bg)" />
      {/* Bold stylised "N" */}
      <path
        d="M13 29V11H17.2L24 22.8V11H27V29H23L16 17.2V29H13Z"
        fill="white"
      />
      {/* Lightning accent slash across the N */}
      <path
        d="M22 8L17 20H21L18 32"
        stroke="white"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.3"
      />
    </svg>
  );
}

export default function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="Nutrox — accueil">
      <NutroxMark
        size={36}
        className="drop-shadow-[0_4px_12px_rgba(245,80,30,0.4)] transition-transform duration-300 group-hover:scale-105"
      />
      <span
        className={`font-display text-[22px] font-extrabold tracking-tight transition-colors ${
          dark ? "text-paper" : "text-ink"
        }`}
      >
        Nutr
        <span className="text-orange">o</span>
        x
      </span>
    </Link>
  );
}

/** Standalone icon mark for use in favicon, admin sidebar, etc. */
export { NutroxMark };
