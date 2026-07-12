"use client";

import { useState } from "react";
import ProductScene from "@/components/ProductScene";

type Img = { url: string; alt: string | null };

export default function Gallery({
  images,
  sceneKey,
  name,
}: {
  images: Img[];
  sceneKey?: string | null;
  name: string;
}) {
  const [active, setActive] = useState(0);
  const hasImages = images.length > 0;
  const current = hasImages ? images[active] : null;

  return (
    <div className="lg:sticky lg:top-32 lg:self-start">
      <div className="overflow-hidden rounded-[22px] border border-line bg-paper">
        <ProductScene
          sceneKey={sceneKey}
          imageUrl={current?.url}
          alt={current?.alt ?? name}
          className="aspect-square w-full"
          iconSize={140}
        />
      </div>
      {hasImages && images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`overflow-hidden rounded-xl border-2 ${
                i === active ? "border-orange" : "border-line"
              }`}
            >
              <ProductScene
                sceneKey={sceneKey}
                imageUrl={img.url}
                alt={img.alt ?? name}
                className="aspect-square w-full"
                iconSize={28}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
