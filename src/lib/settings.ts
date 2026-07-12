import "server-only";
import { prisma } from "./db";
import { WHATSAPP_NUMBER } from "./whatsapp";

// Admin-editable store settings (key/value). Written only from /admin/settings
// (assertAdmin-gated action); read server-side and passed down as props.

export const SETTING_KEYS = {
  whatsappNumber: "whatsapp_number",
} as const;

export async function getSetting(key: string): Promise<string | null> {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  await prisma.setting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

/** The store's WhatsApp number (digits, e.g. "212612345678").
 *  DB setting wins; falls back to NEXT_PUBLIC_WHATSAPP_NUMBER, then placeholder. */
export async function getWhatsappNumber(): Promise<string> {
  const fromDb = await getSetting(SETTING_KEYS.whatsappNumber);
  return fromDb && fromDb.length >= 11 ? fromDb : WHATSAPP_NUMBER;
}
