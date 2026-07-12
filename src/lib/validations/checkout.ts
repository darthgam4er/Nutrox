import { z } from "zod";

export const checkoutAddressSchema = z.object({
  fullName: z.string().min(2, "Nom complet requis (au moins 2 caractères)").max(100),
  line1: z.string().min(5, "Adresse requise (au moins 5 caractères)").max(200),
  line2: z.string().max(200).optional().nullable(),
  city: z.string().min(2, "Ville requise").max(100),
  region: z.string().min(2, "Région requise").max(100),
  postalCode: z.string().min(4, "Code postal invalide").max(20),
  phone: z.string().min(8, "Numéro de téléphone requis").max(30),
  email: z.string().email("Adresse e-mail invalide"),
});

export const checkoutItemSchema = z.object({
  productId: z.string().cuid("ID de produit invalide"),
  quantity: z.number().int().positive("La quantité doit être supérieure à 0"),
});

export const checkoutSchema = z.object({
  address: checkoutAddressSchema,
  shippingMethod: z.enum(["standard", "express", "whiteglove"]),
  promoCode: z.string().optional().nullable(),
  items: z.array(checkoutItemSchema).min(1, "Votre panier est vide"),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type CheckoutAddressInput = z.infer<typeof checkoutAddressSchema>;
