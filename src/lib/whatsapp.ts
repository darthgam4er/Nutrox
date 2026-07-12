// WhatsApp "click-to-chat" — the free way to take customer contact without the
// paid WhatsApp Business API. A tap opens wa.me with a prefilled message to the
// store's number; the owner replies from the free WhatsApp Business app.
// Set the number in .env → NEXT_PUBLIC_WHATSAPP_NUMBER (digits only, e.g. 212612345678).

export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "212600000000").replace(
  /[^0-9]/g,
  "",
);

/** True while the placeholder number is still in use (so the UI can warn/hide). */
export const WHATSAPP_IS_PLACEHOLDER = WHATSAPP_NUMBER === "212600000000";

/** Build a https://wa.me/<number>?text=<message> link. */
export function waLink(message?: string, number: string = WHATSAPP_NUMBER): string {
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** Pretty display, e.g. "212612345678" → "+212 612-345-678". Best-effort for MA. */
export function waDisplay(number: string = WHATSAPP_NUMBER): string {
  if (number.startsWith("212") && number.length === 12) {
    const rest = number.slice(3); // 9 digits
    return `+212 ${rest.slice(0, 3)}-${rest.slice(3, 6)}-${rest.slice(6)}`;
  }
  return `+${number}`;
}

/**
 * Normalize a Moroccan phone number a customer typed into international
 * digits-only form for wa.me. Returns null if it doesn't look usable.
 * Accepts: "0612345678", "+212 612-345-678", "00212612345678", "212612345678".
 */
export function normalizeMaPhone(raw?: string | null): string | null {
  if (!raw) return null;
  let d = raw.replace(/[^0-9]/g, "");
  if (d.startsWith("00")) d = d.slice(2); // 00212... → 212...
  if (d.startsWith("0")) d = "212" + d.slice(1); // 06... → 2126...
  if (!d.startsWith("212")) {
    // Bare 9-digit local number (612345678) → prefix country code.
    if (d.length === 9) d = "212" + d;
    else return null;
  }
  return d.length === 12 ? d : null;
}

// Reusable prefilled messages (French — the storefront language).
export const WA_MESSAGES = {
  general: "Bonjour Nutrox 👋, j'aimerais avoir des informations.",
  product: (name: string, url: string) =>
    `Bonjour Nutrox 👋, je suis intéressé(e) par « ${name} ». Est-il disponible ?\n${url}`,
  order: (orderNumber: string) =>
    `Bonjour Nutrox 👋, je souhaite un renseignement sur ma commande ${orderNumber}.`,

  // Admin → customer templates (paiement à la livraison workflow)
  adminConfirm: (orderNumber: string, total: string) =>
    `Bonjour 👋, ici Nutrox. Nous confirmons votre commande ${orderNumber} d'un montant de ${total} (paiement à la livraison). Pouvez-vous confirmer votre adresse pour la livraison ?`,
  adminShipped: (orderNumber: string) =>
    `Bonjour 👋, ici Nutrox. Votre commande ${orderNumber} a été expédiée et arrivera bientôt. Merci de votre confiance !`,
  adminGeneric: (orderNumber: string) =>
    `Bonjour 👋, ici Nutrox au sujet de votre commande ${orderNumber}.`,
};
