"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { assertAdmin } from "@/lib/guards";
import { ORDER_FLOW, type OrderStatus } from "@/lib/enums";
import { normalizeMaPhone } from "@/lib/whatsapp";
import { setSetting, SETTING_KEYS } from "@/lib/settings";

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8MB
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);

// Uploads a validated image and returns its public URL.
// Production: Vercel Blob (set BLOB_READ_WRITE_TOKEN).
// Dev fallback when no token is set: catbox.moe — no SLA, anonymous,
// uploads are public forever. Never rely on it in production.
async function saveUploadedFile(imageFile: unknown): Promise<string | null> {
  if (!imageFile || typeof imageFile !== "object") {
    return null;
  }
  const fileObj = imageFile as { name?: string; size?: number; type?: string; arrayBuffer?: () => Promise<ArrayBuffer> };
  if (!fileObj.name || !fileObj.size || !fileObj.arrayBuffer || fileObj.size === 0) {
    return null;
  }
  // Server-side validation — the client's accept="image/*" is trivially bypassable.
  if (!fileObj.type || !ALLOWED_IMAGE_TYPES.has(fileObj.type)) {
    console.error("saveUploadedFile: rejected non-image mime type", fileObj.type);
    return null;
  }
  if (fileObj.size > MAX_UPLOAD_BYTES) {
    console.error("saveUploadedFile: rejected oversized file", fileObj.size);
    return null;
  }
  try {
    const bytes = await fileObj.arrayBuffer();

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const { put } = await import("@vercel/blob");
      const { url } = await put(`products/${fileObj.name}`, bytes, {
        access: "public",
        contentType: fileObj.type,
        addRandomSuffix: true,
      });
      return url;
    }

    // Dev fallback: catbox.moe
    const blob = new Blob([bytes], { type: fileObj.type });
    const form = new FormData();
    form.append("reqtype", "fileupload");
    form.append("fileToUpload", blob, fileObj.name);

    const res = await fetch("https://catbox.moe/user/api.php", {
      method: "POST",
      body: form,
    });
    if (!res.ok) {
      throw new Error(`Catbox upload failed: ${res.statusText}`);
    }
    return (await res.text()).trim();
  } catch (err) {
    console.error("Error uploading image:", err);
    return null;
  }
}

// ── Products ───────────────────────────────────────────────────────────────

export async function toggleProductActive(id: string) {
  await assertAdmin();
  const p = await prisma.product.findUnique({ where: { id }, select: { isActive: true } });
  if (!p) return;
  await prisma.product.update({ where: { id }, data: { isActive: !p.isActive } });
  revalidatePath("/admin/products");
  revalidatePath("/");
}

export async function toggleProductFeatured(id: string) {
  await assertAdmin();
  const p = await prisma.product.findUnique({ where: { id }, select: { isFeatured: true } });
  if (!p) return;
  await prisma.product.update({ where: { id }, data: { isFeatured: !p.isFeatured } });
  revalidatePath("/admin/products");
  revalidatePath("/");
}

const productUpdateSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2).max(200),
  priceDh: z.coerce.number().positive().max(10_000_000),
  compareAtDh: z.coerce.number().min(0).max(10_000_000).optional(),
  stock: z.coerce.number().int().min(0).max(1_000_000),
  badge: z.string().max(40).optional(),
  isActive: z.coerce.boolean(),
  isFeatured: z.coerce.boolean(),
  imageUrl: z.string().url().or(z.literal("")).optional(),
  description: z.string().min(5).max(2000),
  categoryId: z.string().min(1),
  brandId: z.string().optional().nullable().or(z.literal("")),
});

const productCreateSchema = z.object({
  name: z.string().min(2).max(200),
  sku: z.string().min(2).max(50),
  priceDh: z.coerce.number().positive().max(10_000_000),
  compareAtDh: z.coerce.number().min(0).max(10_000_000).optional(),
  stock: z.coerce.number().int().min(0).max(1_000_000),
  badge: z.string().max(40).optional(),
  isActive: z.coerce.boolean(),
  isFeatured: z.coerce.boolean(),
  imageUrl: z.string().url().or(z.literal("")).optional(),
  description: z.string().min(5).max(2000),
  categoryId: z.string().min(1),
  brandId: z.string().optional().nullable().or(z.literal("")),
});

export type ActionState = { ok?: boolean; error?: string };

export async function createProduct(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await assertAdmin();

  const imageFile = formData.get("imageFile");
  const uploadedUrl = await saveUploadedFile(imageFile);
  const rawImageUrl = formData.get("imageUrl");
  const imageUrlVal = uploadedUrl || (rawImageUrl !== null ? (rawImageUrl as string) : undefined);

  const parsed = productCreateSchema.safeParse({
    name: formData.get("name"),
    sku: formData.get("sku"),
    priceDh: formData.get("priceDh"),
    compareAtDh: formData.get("compareAtDh") || undefined,
    stock: formData.get("stock"),
    badge: (formData.get("badge") as string) || undefined,
    isActive: formData.get("isActive") === "on" || formData.get("isActive") === "true",
    isFeatured: formData.get("isFeatured") === "on" || formData.get("isFeatured") === "true",
    imageUrl: imageUrlVal,
    description: formData.get("description"),
    categoryId: formData.get("categoryId"),
    brandId: formData.get("brandId") || undefined,
  });
  if (!parsed.success) return { error: "Champs invalides. Vérifiez les valeurs." };

  const d = parsed.data;

  // Check SKU uniqueness
  const existingSku = await prisma.product.findUnique({ where: { sku: d.sku } });
  if (existingSku) return { error: "Un produit avec ce SKU existe déjà." };

  // Generate unique slug
  let slug = d.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const existingSlug = await prisma.product.findUnique({ where: { slug } });
  if (existingSlug) slug = `${slug}-${Math.floor(Math.random() * 1000)}`;

  // Enforce single-hero logic: if badge is DEAL OF THE DAY, clear it elsewhere
  if (d.badge === "DEAL OF THE DAY") {
    await prisma.product.updateMany({
      where: { badge: "DEAL OF THE DAY" },
      data: { badge: null },
    });
  }

  await prisma.product.create({
    data: {
      name: d.name,
      slug,
      sku: d.sku,
      description: d.description,
      priceCents: Math.round(d.priceDh * 100),
      compareAtCents: d.compareAtDh ? Math.round(d.compareAtDh * 100) : null,
      stock: d.stock,
      badge: d.badge && d.badge.length > 0 ? d.badge : null,
      isActive: d.isActive,
      isFeatured: d.isFeatured,
      categoryId: d.categoryId,
      brandId: d.brandId && d.brandId !== "" ? d.brandId : null,
      images: d.imageUrl ? {
        create: {
          url: d.imageUrl,
          position: 0,
        }
      } : undefined,
    },
  });

  revalidatePath("/admin/products");
  revalidatePath("/");
  return { ok: true };
}

export async function updateProduct(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await assertAdmin();

  const imageFile = formData.get("imageFile");
  const uploadedUrl = await saveUploadedFile(imageFile);
  const rawImageUrl = formData.get("imageUrl");
  const imageUrlVal = uploadedUrl || (rawImageUrl !== null ? (rawImageUrl as string) : undefined);

  const parsed = productUpdateSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    priceDh: formData.get("priceDh"),
    compareAtDh: formData.get("compareAtDh") || undefined,
    stock: formData.get("stock"),
    badge: (formData.get("badge") as string) || undefined,
    isActive: formData.get("isActive") === "on" || formData.get("isActive") === "true",
    isFeatured: formData.get("isFeatured") === "on" || formData.get("isFeatured") === "true",
    imageUrl: imageUrlVal,
    description: formData.get("description"),
    categoryId: formData.get("categoryId"),
    brandId: formData.get("brandId") || undefined,
  });
  if (!parsed.success) return { error: "Champs invalides. Vérifiez les valeurs." };

  const d = parsed.data;

  // Enforce single-hero logic: if badge is DEAL OF THE DAY, clear it elsewhere
  if (d.badge === "DEAL OF THE DAY") {
    await prisma.product.updateMany({
      where: {
        badge: "DEAL OF THE DAY",
        NOT: { id: d.id }
      },
      data: { badge: null },
    });
  }

  await prisma.product.update({
    where: { id: d.id },
    data: {
      name: d.name,
      priceCents: Math.round(d.priceDh * 100),
      compareAtCents: d.compareAtDh ? Math.round(d.compareAtDh * 100) : null,
      stock: d.stock,
      badge: d.badge && d.badge.length > 0 ? d.badge : null,
      isActive: d.isActive,
      isFeatured: d.isFeatured,
      description: d.description,
      categoryId: d.categoryId,
      brandId: d.brandId && d.brandId !== "" ? d.brandId : null,
    },
  });

  if (d.imageUrl !== undefined) {
    const existingImage = await prisma.productImage.findFirst({
      where: { productId: d.id },
    });
    if (existingImage) {
      if (d.imageUrl === "") {
        await prisma.productImage.delete({ where: { id: existingImage.id } });
      } else {
        await prisma.productImage.update({
          where: { id: existingImage.id },
          data: { url: d.imageUrl },
        });
      }
    } else if (d.imageUrl !== "") {
      await prisma.productImage.create({
        data: {
          productId: d.id,
          url: d.imageUrl,
          position: 0,
        },
      });
    }
  }

  revalidatePath("/admin/products");
  revalidatePath("/");
  return { ok: true };
}

// ── Orders ─────────────────────────────────────────────────────────────────

export async function advanceOrder(id: string) {
  await assertAdmin();
  const order = await prisma.order.findUnique({ where: { id }, select: { status: true } });
  if (!order) return;

  const idx = ORDER_FLOW.indexOf(order.status as OrderStatus);
  if (idx < 0 || idx >= ORDER_FLOW.length - 1) return; // already delivered / not in flow
  const next = ORDER_FLOW[idx + 1];

  await prisma.order.update({
    where: { id },
    data: {
      status: next,
      ...(next === "SHIPPED" ? { shippedAt: new Date() } : {}),
      ...(next === "DELIVERED" ? { deliveredAt: new Date() } : {}),
    },
  });
  revalidatePath("/admin/orders");
}

export async function cancelOrder(id: string) {
  await assertAdmin();
  await prisma.order.update({ where: { id }, data: { status: "CANCELLED" } });
  revalidatePath("/admin/orders");
}

// ── Banners ────────────────────────────────────────────────────────────────

export async function toggleBanner(id: string) {
  await assertAdmin();
  const b = await prisma.banner.findUnique({ where: { id }, select: { isActive: true } });
  if (!b) return;
  await prisma.banner.update({ where: { id }, data: { isActive: !b.isActive } });
  revalidatePath("/admin/banners");
  revalidatePath("/");
}

// ── Categories & Brands ──────────────────────────────────────────────────────

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // strip accents
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const categorySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2).max(60),
  description: z.string().max(300).optional().or(z.literal("")),
  iconKey: z.string().max(30).optional().or(z.literal("")),
});

export async function saveCategory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await assertAdmin();
  const parsed = categorySchema.safeParse({
    id: (formData.get("id") as string) || undefined,
    name: formData.get("name"),
    description: (formData.get("description") as string) || undefined,
    iconKey: (formData.get("iconKey") as string) || undefined,
  });
  if (!parsed.success) return { error: "Nom de catégorie invalide." };

  const d = parsed.data;
  const slug = slugify(d.name);

  // Slug must be unique (excluding self on edit).
  const clash = await prisma.category.findFirst({
    where: { slug, ...(d.id ? { NOT: { id: d.id } } : {}) },
    select: { id: true },
  });
  if (clash) return { error: "Une catégorie avec un nom similaire existe déjà." };

  const data = {
    name: d.name,
    slug,
    description: d.description || null,
    iconKey: d.iconKey || null,
  };

  if (d.id) await prisma.category.update({ where: { id: d.id }, data });
  else await prisma.category.create({ data });

  revalidatePath("/admin/categories");
  revalidatePath("/");
  return { ok: true };
}

export async function deleteCategory(id: string): Promise<ActionState> {
  await assertAdmin();
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) return { error: `Impossible : ${count} produit(s) utilisent cette catégorie.` };
  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
  revalidatePath("/");
  return { ok: true };
}

const brandSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2).max(60),
  logoUrl: z.string().url().or(z.literal("")).optional(),
});

export async function saveBrand(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await assertAdmin();
  const parsed = brandSchema.safeParse({
    id: (formData.get("id") as string) || undefined,
    name: formData.get("name"),
    logoUrl: (formData.get("logoUrl") as string) || undefined,
  });
  if (!parsed.success) return { error: "Nom de marque invalide." };

  const d = parsed.data;
  const slug = slugify(d.name);
  const clash = await prisma.brand.findFirst({
    where: { OR: [{ slug }, { name: d.name }], ...(d.id ? { NOT: { id: d.id } } : {}) },
    select: { id: true },
  });
  if (clash) return { error: "Une marque avec ce nom existe déjà." };

  const data = { name: d.name, slug, logoUrl: d.logoUrl || null };
  if (d.id) await prisma.brand.update({ where: { id: d.id }, data });
  else await prisma.brand.create({ data });

  revalidatePath("/admin/categories");
  revalidatePath("/");
  return { ok: true };
}

export async function deleteBrand(id: string): Promise<ActionState> {
  await assertAdmin();
  const count = await prisma.product.count({ where: { brandId: id } });
  if (count > 0) return { error: `Impossible : ${count} produit(s) utilisent cette marque.` };
  await prisma.brand.delete({ where: { id } });
  revalidatePath("/admin/categories");
  revalidatePath("/");
  return { ok: true };
}

// ── Settings ─────────────────────────────────────────────────────────────────

export async function saveSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await assertAdmin();

  const raw = (formData.get("whatsappNumber") as string) ?? "";
  const normalized = normalizeMaPhone(raw);
  if (!normalized) {
    return { error: "Numéro invalide. Exemples acceptés : 0612345678, +212 612-345-678." };
  }

  await setSetting(SETTING_KEYS.whatsappNumber, normalized);

  // WhatsApp links appear across the storefront — refresh everything.
  revalidatePath("/", "layout");
  return { ok: true };
}
