import { pickArtKind, renderArt, getProductPhotoUrl } from "@/lib/product-art";

// Pastel scene tints per category (bg). Product illustration sits on top.
const SCENE_BG: Record<string, string> = {
  fridges: "#e7ecff",
  kitchen: "#ffefd6",
  laundry: "#e6ecff",
  tvs: "#efe7ff",
  phones: "#ffe7da",
  smartphones: "#ffe7da",
  laptops: "#e9e9ff",
  audio: "#eef7ce",
};

export function sceneBgFor(key?: string | null) {
  return (key && SCENE_BG[key]) || "#f0ece3";
}

export default function ProductScene({
  sceneKey,
  name = "",
  imageUrl,
  alt,
  className = "",
  artScale = 0.72,
  iconSize,
}: {
  sceneKey?: string | null;
  name?: string;
  imageUrl?: string | null;
  alt?: string;
  className?: string;
  artScale?: number; // fraction of the panel the illustration fills
  iconSize?: number; // size in pixels (overrides artScale if set)
}) {
  const bg = sceneBgFor(sceneKey);
  const activeImageUrl = imageUrl || getProductPhotoUrl(name || alt || "", sceneKey);

  if (activeImageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <div className={`flex items-center justify-center overflow-hidden ${className}`} style={{ backgroundColor: bg }}>
        <img src={activeImageUrl} alt={alt ?? name} className="h-full w-full object-cover" />
      </div>
    );
  }

  const svg = renderArt(pickArtKind(name, sceneKey));

  const sizeStyle = iconSize
    ? { width: `${iconSize}px`, height: `${iconSize}px` }
    : { width: `${artScale * 100}%`, height: `${artScale * 100}%` };

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ backgroundColor: bg }}
      role="img"
      aria-label={alt ?? name}
    >
      <span
        className="block drop-shadow-[0_14px_22px_rgba(0,0,0,0.14)]"
        style={sizeStyle}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </div>
  );
}
