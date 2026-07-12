// Single source of truth for the string-based "enums" used across the DB + Zod.
// Kept as const arrays so we get both runtime validation and TS literal types,
// and so the schema stays portable between SQLite and PostgreSQL.

export const ROLES = ["CUSTOMER", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "FULFILLING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

// Forward-only fulfillment flow used by the admin "advance stage" action.
export const ORDER_FLOW: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "FULFILLING",
  "SHIPPED",
  "DELIVERED",
];

export const PAYMENT_METHODS = ["COD"] as const; // add "CMI" | "YOUCANPAY" later
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const BANNER_SLOTS = ["HERO", "PROMO_LEFT", "PROMO_RIGHT", "STRIP"] as const;
export type BannerSlot = (typeof BANNER_SLOTS)[number];

export const EVENT_TYPES = [
  "PAGE_VIEW",
  "PRODUCT_VIEW",
  "ADD_TO_CART",
  "REMOVE_FROM_CART",
  "BEGIN_CHECKOUT",
  "PURCHASE",
  "SEARCH",
  "WISHLIST_ADD",
  "BANNER_CLICK",
  "SIGNUP",
] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  FULFILLING: "Preparing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};
