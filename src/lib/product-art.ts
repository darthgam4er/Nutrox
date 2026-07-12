// Nutrox product art — studio-render-style SVGs, ported from the design handoff's
// product-art.js. Each returns a self-contained <svg> (viewBox 0 0 200 200) with a
// contact shadow. Rendered via <ProductArt/>. Static, trusted markup (no user input).

const STEEL =
  '<linearGradient id="g_steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b6bec6"/><stop offset=".16" stop-color="#eef2f5"/><stop offset=".38" stop-color="#ccd4db"/><stop offset=".6" stop-color="#e6ebef"/><stop offset=".82" stop-color="#c2cad1"/><stop offset="1" stop-color="#aab3bb"/></linearGradient>';
const GLOSS =
  '<linearGradient id="g_gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".14" stop-color="#fff" stop-opacity="0"/></linearGradient>';

function wrap(defs: string, body: string) {
  return (
    '<svg viewBox="0 0 200 200" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="display:block;overflow:visible">' +
    "<defs>" + defs + "</defs>" +
    '<ellipse cx="100" cy="187" rx="60" ry="8" fill="#0b0b12" opacity=".13"/>' +
    body +
    "</svg>"
  );
}

function tv(a: string, b: string, c: string) {
  return wrap(
    '<linearGradient id="g_scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset=".5" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></linearGradient>' +
      '<linearGradient id="g_shine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".33"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/></linearGradient>',
    '<rect x="20" y="34" width="160" height="98" rx="6" fill="#0c0f14"/>' +
      '<rect x="24" y="38" width="152" height="90" rx="3" fill="url(#g_scr)"/>' +
      '<circle cx="150" cy="62" r="15" fill="#fff" opacity=".28"/>' +
      '<rect x="24" y="38" width="152" height="90" rx="3" fill="url(#g_shine)"/>' +
      '<rect x="94" y="132" width="12" height="16" fill="#20262e"/>' +
      '<rect x="66" y="147" width="68" height="6" rx="3" fill="#2b333d"/>',
  );
}

function phone(a: string, b: string) {
  return wrap(
    '<linearGradient id="g_wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>',
    '<rect x="72" y="24" width="56" height="152" rx="14" fill="#1b1f26" stroke="#333b45" stroke-width="1.5"/>' +
      '<rect x="76" y="28" width="48" height="144" rx="11" fill="url(#g_wall)"/>' +
      '<rect x="92" y="31.5" width="16" height="4.5" rx="2.2" fill="#12151a"/>' +
      '<rect x="83" y="150" width="34" height="4" rx="2" fill="#fff" opacity=".5"/>' +
      '<rect x="128" y="60" width="2.5" height="18" rx="1.2" fill="#333b45"/>' +
      '<rect x="79" y="33" width="18" height="18" rx="5" fill="#10131a"/><circle cx="84.5" cy="38.5" r="2.4" fill="#2f6d8c"/><circle cx="91" cy="45" r="2.4" fill="#2f6d8c"/><circle cx="84.5" cy="45" r="1.4" fill="#245"/>',
  );
}

function washer(glassA: string, glassB: string) {
  return wrap(
    STEEL + GLOSS +
      '<radialGradient id="g_drum" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="' + glassB + '"/><stop offset=".7" stop-color="' + glassA + '"/><stop offset="1" stop-color="#0b1620"/></radialGradient>',
    '<rect x="46" y="26" width="108" height="146" rx="12" fill="url(#g_steel)" stroke="#9aa4ad" stroke-width="1.2"/>' +
      '<rect x="46" y="26" width="108" height="146" rx="12" fill="url(#g_gloss)"/>' +
      '<rect x="46" y="26" width="108" height="30" rx="12" fill="#dfe4e8"/><rect x="46" y="52" width="108" height="3" fill="#b3bcc4"/>' +
      '<rect x="56" y="35" width="40" height="10" rx="2.5" fill="#20262e"/><rect x="58" y="37.5" width="18" height="2" rx="1" fill="#59b0ff"/>' +
      '<circle cx="134" cy="41" r="6.5" fill="#c2cad1" stroke="#8f99a2" stroke-width="1.4"/><rect x="133" y="35" width="2" height="6" rx="1" fill="#5c646d"/>' +
      '<circle cx="100" cy="118" r="42" fill="#cdd5dc" stroke="#9aa4ad" stroke-width="1.5"/>' +
      '<circle cx="100" cy="118" r="34" fill="#aeb7bf"/>' +
      '<circle cx="100" cy="118" r="30" fill="url(#g_drum)"/>' +
      '<circle cx="100" cy="118" r="30" fill="none" stroke="#0b1620" stroke-width="1" opacity=".5"/>' +
      '<ellipse cx="90" cy="106" rx="9" ry="6" fill="#fff" opacity=".22"/>',
  );
}

export type ArtKind =
  | "fridge" | "sidebyside" | "range" | "microwave" | "washer" | "dryer"
  | "tv" | "tv2" | "phone" | "phone2" | "laptop" | "headphones";

const ART: Record<ArtKind, string> = {
  fridge: wrap(
    STEEL + GLOSS,
    '<rect x="54" y="14" width="92" height="170" rx="12" fill="url(#g_steel)" stroke="#9aa4ad" stroke-width="1.2"/>' +
      '<rect x="54" y="14" width="92" height="170" rx="12" fill="url(#g_gloss)"/>' +
      '<line x1="100" y1="18" x2="100" y2="119" stroke="#8f99a2" stroke-width="1.4"/>' +
      '<rect x="57" y="122" width="86" height="3.2" rx="1.6" fill="#8f99a2" opacity=".5"/>' +
      '<line x1="100" y1="126" x2="100" y2="180" stroke="#8f99a2" stroke-width="1"/>' +
      '<rect x="90" y="30" width="4.5" height="82" rx="2.2" fill="#7c858e"/><rect x="105.5" y="30" width="4.5" height="82" rx="2.2" fill="#7c858e"/>' +
      '<rect x="90" y="135" width="20" height="4.2" rx="2.1" fill="#7c858e"/>' +
      '<rect x="63" y="28" width="17" height="11" rx="2.2" fill="#141d26"/><rect x="65.5" y="31.4" width="8" height="1.7" rx=".8" fill="#59b0ff"/><rect x="65.5" y="34.4" width="5" height="1.5" rx=".7" fill="#3d6b86"/>',
  ),
  sidebyside: wrap(
    STEEL + GLOSS,
    '<rect x="56" y="14" width="88" height="170" rx="12" fill="url(#g_steel)" stroke="#9aa4ad" stroke-width="1.2"/>' +
      '<rect x="56" y="14" width="88" height="170" rx="12" fill="url(#g_gloss)"/>' +
      '<line x1="100" y1="18" x2="100" y2="180" stroke="#8f99a2" stroke-width="1.6"/>' +
      '<rect x="90" y="34" width="4.5" height="120" rx="2.2" fill="#7c858e"/><rect x="105.5" y="34" width="4.5" height="120" rx="2.2" fill="#7c858e"/>' +
      '<rect x="63" y="30" width="15" height="26" rx="3" fill="#141d26"/><rect x="65.5" y="33.5" width="10" height="1.8" rx=".9" fill="#59b0ff"/><rect x="65.5" y="37.5" width="7" height="1.6" rx=".8" fill="#3d6b86"/><circle cx="66.5" cy="49" r="2" fill="#2b3d4d"/><circle cx="73" cy="49" r="2" fill="#2b3d4d"/>',
  ),
  tv: tv("#ff8a3d", "#ff4d8d", "#7a4dff"),
  tv2: tv("#28c0ff", "#3d6bff", "#0b2a66"),
  phone: phone("#7a4dff", "#ff4d8d"),
  phone2: phone("#12b98a", "#0b7f8f"),
  washer: washer("#173a5e", "#2b6fb0"),
  dryer: washer("#3a2f18", "#8a6a2a"),
  headphones: wrap(
    '<linearGradient id="g_cup" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3f47"/><stop offset=".5" stop-color="#22262c"/><stop offset="1" stop-color="#12151a"/></linearGradient>' +
      '<linearGradient id="g_band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5058"/><stop offset="1" stop-color="#1c2026"/></linearGradient>',
    '<path d="M46 116 V96 a54 54 0 0 1 108 0 V116" fill="none" stroke="url(#g_band)" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M46 112 V96 a54 54 0 0 1 108 0 V112" fill="none" stroke="#5b626b" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>' +
      '<rect x="34" y="104" width="34" height="52" rx="15" fill="url(#g_cup)" stroke="#0e1116" stroke-width="1"/>' +
      '<rect x="132" y="104" width="34" height="52" rx="15" fill="url(#g_cup)" stroke="#0e1116" stroke-width="1"/>' +
      '<ellipse cx="51" cy="130" rx="10" ry="17" fill="#0c0e12"/><ellipse cx="149" cy="130" rx="10" ry="17" fill="#0c0e12"/>' +
      '<circle cx="51" cy="130" r="3.4" fill="#d6f84a"/><circle cx="149" cy="130" r="3.4" fill="#3a3f47"/>',
  ),
  range: wrap(
    STEEL + GLOSS +
      '<radialGradient id="g_oven" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#3a2410"/><stop offset="1" stop-color="#0c0a08"/></radialGradient>',
    '<rect x="44" y="40" width="112" height="140" rx="8" fill="url(#g_steel)" stroke="#9aa4ad" stroke-width="1.2"/>' +
      '<rect x="44" y="40" width="112" height="140" rx="8" fill="url(#g_gloss)"/>' +
      '<rect x="42" y="36" width="116" height="20" rx="5" fill="#2a2f36"/>' +
      '<circle cx="66" cy="46" r="4.2" fill="#c2cad1"/><circle cx="84" cy="46" r="4.2" fill="#c2cad1"/><circle cx="116" cy="46" r="4.2" fill="#c2cad1"/><circle cx="134" cy="46" r="4.2" fill="#c2cad1"/>' +
      '<circle cx="100" cy="46" r="7" fill="#0e1116"/><circle cx="100" cy="46" r="3.5" fill="#59b0ff" opacity=".7"/>' +
      '<rect x="54" y="66" width="92" height="8" rx="4" fill="#8f99a2"/>' +
      '<rect x="52" y="82" width="96" height="88" rx="6" fill="#20262e"/>' +
      '<rect x="58" y="90" width="84" height="66" rx="4" fill="url(#g_oven)"/>' +
      '<rect x="58" y="90" width="84" height="20" rx="4" fill="#fff" opacity=".05"/>',
  ),
  microwave: wrap(
    STEEL + GLOSS +
      '<linearGradient id="g_mwin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#20303a"/><stop offset="1" stop-color="#0b1216"/></linearGradient>',
    '<rect x="26" y="62" width="148" height="76" rx="9" fill="url(#g_steel)" stroke="#9aa4ad" stroke-width="1.2"/>' +
      '<rect x="26" y="62" width="148" height="76" rx="9" fill="url(#g_gloss)"/>' +
      '<rect x="36" y="72" width="88" height="56" rx="5" fill="url(#g_mwin)" stroke="#7c858e" stroke-width="1.4"/>' +
      '<g stroke="#3a4a55" stroke-width="1" opacity=".5"><line x1="44" y1="78" x2="44" y2="122"/><line x1="52" y1="78" x2="52" y2="122"/><line x1="60" y1="78" x2="60" y2="122"/></g>' +
      '<ellipse cx="86" cy="118" rx="26" ry="5" fill="#000" opacity=".3"/>' +
      '<rect x="134" y="72" width="30" height="56" rx="4" fill="#20262e"/><rect x="138" y="76" width="22" height="12" rx="2" fill="#0e1116"/><rect x="140" y="79" width="12" height="2.4" rx="1" fill="#59d3ff"/>' +
      '<circle cx="145" cy="98" r="3" fill="#c2cad1"/><circle cx="153" cy="98" r="3" fill="#c2cad1"/><circle cx="145" cy="108" r="3" fill="#c2cad1"/><circle cx="153" cy="108" r="3" fill="#c2cad1"/><circle cx="145" cy="118" r="3" fill="#c2cad1"/><circle cx="153" cy="118" r="3" fill="#c2cad1"/>',
  ),
  laptop: wrap(
    '<linearGradient id="g_lwall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b72ff"/><stop offset=".5" stop-color="#7a4dff"/><stop offset="1" stop-color="#ff4d8d"/></linearGradient>' +
      '<linearGradient id="g_deck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3d9df"/><stop offset="1" stop-color="#aeb6be"/></linearGradient>',
    '<rect x="40" y="44" width="120" height="80" rx="6" fill="#1b1f26" stroke="#333b45" stroke-width="1.5"/>' +
      '<rect x="45" y="49" width="110" height="70" rx="3" fill="url(#g_lwall)"/>' +
      '<circle cx="132" cy="70" r="12" fill="#fff" opacity=".22"/>' +
      '<path d="M30 124 h140 a6 6 0 0 1 -6 8 H36 a6 6 0 0 1 -6 -8 Z" fill="url(#g_deck)" stroke="#96a0a8" stroke-width="1"/>' +
      '<rect x="84" y="126" width="32" height="3.4" rx="1.7" fill="#8c959d"/>' +
      '<g fill="#c6cdd4"><rect x="48" y="127" width="104" height="1.6"/></g>',
  ),
};

/** Choose the best illustration for a product from its name + category iconKey. */
export function pickArtKind(name: string, iconKey?: string | null): ArtKind {
  const n = name.toLowerCase();
  switch (iconKey) {
    case "fridges":
      return n.includes("side-by-side") || n.includes("side by side") ? "sidebyside" : "fridge";
    case "kitchen":
      return n.includes("microwave") ? "microwave" : "range";
    case "laundry":
      return n.includes("dryer") ? "dryer" : "washer";
    case "tvs":
      return n.includes("qled") ? "tv2" : "tv";
    case "phones":
    case "smartphones":
      return n.includes("lite") ? "phone2" : "phone";
    case "laptops":
      return "laptop";
    case "audio":
      return "headphones";
    default:
      return "fridge";
  }
}

export function renderArt(kind: ArtKind): string {
  return ART[kind];
}

const PHOTO_IDS: Record<string, string> = {
  p1: "photo-1571175443880-49e1d25b2bc5",
  p2: "photo-1536353284924-9220c464e262",
  p3: "photo-1556911220-bff31c812dba",
  p4: "photo-1585659722983-3a675dabf23d",
  p5: "photo-1626806787461-102c1bfaaea1",
  p6: "photo-1604335399105-a0c585fd81a1",
  p7: "photo-1593359677879-a4bb92f829d1",
  p8: "photo-1552975084-6e027cd345c2",
  p9: "photo-1511707171634-5f897ff02aa9",
  p10: "photo-1510557880182-3d4d3cba35a5",
  p11: "photo-1496181133206-80ce9b88a853",
  p12: "photo-1505740420928-5e560c06d30e",
};

const CAT2ID: Record<string, string> = {
  fridges: "p1",
  kitchen: "p3",
  laundry: "p5",
  tvs: "p7",
  phones: "p9",
  smartphones: "p9",
  laptops: "p11",
  audio: "p12",
};

export function getProductPhotoUrl(nameOrSlug: string, categorySlug?: string | null): string | null {
  const s = nameOrSlug.toLowerCase();
  
  let key: string | null = null;
  if (s.includes("arcticpro") && (s.includes("28") || s.includes("fridge") || s.includes("refrigerator"))) {
    key = "p1";
  } else if (s.includes("chillmax")) {
    key = "p2";
  } else if (s.includes("novacook") && (s.includes("range") || s.includes("burner") || s.includes("induction"))) {
    key = "p3";
  } else if (s.includes("microwave") || s.includes("micro-ondes")) {
    key = "p4";
  } else if (s.includes("washer") || s.includes("lave-linge")) {
    key = "p5";
  } else if (s.includes("dryer") || s.includes("sèche-linge")) {
    key = "p6";
  } else if (s.includes("vivid") && (s.includes("65") || s.includes("oled"))) {
    key = "p7";
  } else if (s.includes("vivid") && (s.includes("55") || s.includes("qled"))) {
    key = "p8";
  } else if (s.includes("pulse") && (s.includes("x5") || s.includes("256gb"))) {
    key = "p9";
  } else if (s.includes("pulse") && (s.includes("lite") || s.includes("128gb"))) {
    key = "p10";
  } else if (s.includes("forge") || s.includes("ultrabook")) {
    key = "p11";
  } else if (s.includes("boom") || s.includes("headphones") || s.includes("casque")) {
    key = "p12";
  }

  const id = key || (categorySlug ? CAT2ID[categorySlug] : null);
  if (!id || !PHOTO_IDS[id]) return null;

  return `https://images.unsplash.com/${PHOTO_IDS[id]}?w=800&q=80&auto=format&fit=crop`;
}
