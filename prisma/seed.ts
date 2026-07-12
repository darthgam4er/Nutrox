import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Prices are in MAD centimes (1 MAD = 100). Values reflect realistic Moroccan retail.
const MAD = (dirhams: number) => Math.round(dirhams * 100);

const CATEGORIES = [
  { name: "Fridges", slug: "fridges", iconKey: "fridges", description: "Refrigerators & freezers" },
  { name: "Kitchen", slug: "kitchen", iconKey: "kitchen", description: "Ranges, ovens & microwaves" },
  { name: "Laundry", slug: "laundry", iconKey: "laundry", description: "Washers & dryers" },
  { name: "TVs", slug: "tvs", iconKey: "tvs", description: "4K, OLED & QLED televisions" },
  { name: "Smartphones", slug: "smartphones", iconKey: "phones", description: "5G phones & accessories" },
  { name: "Laptops", slug: "laptops", iconKey: "laptops", description: "Ultrabooks & workstations" },
  { name: "Audio", slug: "audio", iconKey: "audio", description: "Headphones & speakers" },
];

const BRANDS = [
  "ArcticPro", "ChillMax", "NovaCook", "PureWash", "Vivid", "Pulse", "Forge", "Boom",
].map((name) => ({ name, slug: name.toLowerCase() }));

type SeedProduct = {
  name: string;
  slug: string;
  description: string;
  price: number; // dirhams
  compareAt?: number; // dirhams
  sku: string;
  stock: number;
  category: string; // slug
  brand: string; // name
  badge?: string;
  featured?: boolean;
  rating: number;
  ratingCount: number;
  freightOnly?: boolean;
  specs?: [string, string][];
};

const PRODUCTS: SeedProduct[] = [
  {
    name: "ArcticPro 4-Door French Door Refrigerator 28 cu ft",
    slug: "arcticpro-4-door-french-door-28",
    description:
      "A spacious 4-door French door refrigerator with dual inverter cooling, a flexible convertible drawer, and an internal water dispenser. Keeps produce fresh longer with humidity-controlled crispers.",
    price: 17999, compareAt: 22999, sku: "NTX-FR-ARC-28", stock: 12,
    category: "fridges", brand: "ArcticPro", badge: "DEAL OF THE DAY", featured: true,
    rating: 4.7, ratingCount: 213, freightOnly: true,
    specs: [["Capacity", "28 cu ft"], ["Type", "French Door"], ["Energy", "A++"], ["Warranty", "2 years"]],
  },
  {
    name: "ChillMax Side-by-Side Smart Refrigerator 26 cu ft",
    slug: "chillmax-side-by-side-smart-26",
    description:
      "Side-by-side smart refrigerator with Wi-Fi, an ice & water dispenser, and app-controlled temperature zones.",
    price: 14999, compareAt: 18999, sku: "NTX-FR-CHM-26", stock: 9,
    category: "fridges", brand: "ChillMax", featured: true,
    rating: 4.5, ratingCount: 156, freightOnly: true,
    specs: [["Capacity", "26 cu ft"], ["Type", "Side-by-Side"], ["Smart", "Wi-Fi"], ["Warranty", "2 years"]],
  },
  {
    name: "NovaCook 5-Burner Induction Slide-In Range",
    slug: "novacook-5-burner-induction-range",
    description:
      "5-burner induction slide-in range with a true convection oven and a bridge element for large cookware.",
    price: 10999, compareAt: 13999, sku: "NTX-KT-NVC-RNG", stock: 15,
    category: "kitchen", brand: "NovaCook", featured: true,
    rating: 4.6, ratingCount: 98, freightOnly: true,
    specs: [["Burners", "5"], ["Oven", "Convection"], ["Type", "Induction"], ["Warranty", "1 year"]],
  },
  {
    name: "NovaCook 1.9 cu ft Over-the-Range Microwave",
    slug: "novacook-over-range-microwave-1-9",
    description: "Over-the-range microwave with sensor cooking, a 400 CFM vent, and one-touch presets.",
    price: 2799, compareAt: 3499, sku: "NTX-KT-NVC-MW", stock: 40,
    category: "kitchen", brand: "NovaCook",
    rating: 4.3, ratingCount: 61,
    specs: [["Capacity", "1.9 cu ft"], ["Venting", "400 CFM"], ["Power", "1000 W"]],
  },
  {
    name: "PureWash 5.0 cu ft Front-Load Washer",
    slug: "purewash-front-load-washer-5-0",
    description: "High-efficiency front-load washer with steam wash, 12 cycles, and a quiet inverter motor.",
    price: 7499, compareAt: 9999, sku: "NTX-LN-PRW-WSH", stock: 22,
    category: "laundry", brand: "PureWash", featured: true,
    rating: 4.6, ratingCount: 187, freightOnly: true,
    specs: [["Capacity", "5.0 cu ft"], ["Type", "Front-Load"], ["Steam", "Yes"], ["Warranty", "2 years"]],
  },
  {
    name: "PureWash 7.4 cu ft Smart Electric Dryer",
    slug: "purewash-smart-electric-dryer-7-4",
    description: "Smart electric dryer with moisture sensors, steam refresh, and app notifications.",
    price: 6999, compareAt: 8999, sku: "NTX-LN-PRW-DRY", stock: 18,
    category: "laundry", brand: "PureWash",
    rating: 4.4, ratingCount: 120, freightOnly: true,
    specs: [["Capacity", "7.4 cu ft"], ["Type", "Electric"], ["Smart", "Wi-Fi"]],
  },
  {
    name: 'Vivid 65" 4K OLED Smart TV',
    slug: "vivid-65-4k-oled-smart-tv",
    description:
      "65-inch 4K OLED with perfect blacks, 120Hz gaming, Dolby Vision & Atmos, and a fast smart platform.",
    price: 12999, compareAt: 17999, sku: "NTX-TV-VVD-65", stock: 25,
    category: "tvs", brand: "Vivid", badge: "HOT", featured: true,
    rating: 4.8, ratingCount: 402,
    specs: [["Size", "65 in"], ["Panel", "OLED"], ["Resolution", "4K"], ["Refresh", "120Hz"]],
  },
  {
    name: 'Vivid 55" QLED 4K Smart TV',
    slug: "vivid-55-qled-4k-smart-tv",
    description: "55-inch QLED with quantum-dot color, HDR10+, and low-latency game mode.",
    price: 5999, compareAt: 8999, sku: "NTX-TV-VVD-55", stock: 30,
    category: "tvs", brand: "Vivid",
    rating: 4.5, ratingCount: 244,
    specs: [["Size", "55 in"], ["Panel", "QLED"], ["Resolution", "4K"], ["HDR", "HDR10+"]],
  },
  {
    name: "Pulse X5 5G Smartphone 256GB",
    slug: "pulse-x5-5g-256gb",
    description:
      "Flagship 5G smartphone with a 6.7-inch 120Hz AMOLED, triple 50MP camera, and all-day battery.",
    price: 8999, compareAt: 10999, sku: "NTX-PH-PLS-X5", stock: 60,
    category: "smartphones", brand: "Pulse", badge: "NEW", featured: true,
    rating: 4.6, ratingCount: 331,
    specs: [["Display", "6.7 in AMOLED"], ["Storage", "256 GB"], ["5G", "Yes"], ["Camera", "50MP triple"]],
  },
  {
    name: "Pulse Lite 5G 128GB",
    slug: "pulse-lite-5g-128gb",
    description: "Affordable 5G phone with a 90Hz display, 5000mAh battery, and dual camera.",
    price: 3999, compareAt: 4999, sku: "NTX-PH-PLS-LT", stock: 85,
    category: "smartphones", brand: "Pulse",
    rating: 4.3, ratingCount: 198,
    specs: [["Display", "6.5 in"], ["Storage", "128 GB"], ["Battery", "5000 mAh"], ["5G", "Yes"]],
  },
  {
    name: "Forge 14 Ultrabook i7/16GB",
    slug: "forge-14-ultrabook-i7-16gb",
    description:
      "14-inch ultrabook with an Intel Core i7, 16GB RAM, 512GB SSD, and a bright 2.8K display in an aluminum body.",
    price: 11499, compareAt: 13999, sku: "NTX-LP-FRG-14", stock: 20,
    category: "laptops", brand: "Forge", featured: true,
    rating: 4.7, ratingCount: 142,
    specs: [["CPU", "Core i7"], ["RAM", "16 GB"], ["Storage", "512 GB SSD"], ["Display", "14 in 2.8K"]],
  },
  {
    name: "Boom 360 Wireless Headphones",
    slug: "boom-360-wireless-headphones",
    description:
      "Over-ear wireless headphones with adaptive noise cancelling, spatial audio, and 40-hour battery.",
    price: 1999, compareAt: 2799, sku: "NTX-AU-BOM-360", stock: 120,
    category: "audio", brand: "Boom", badge: "BESTSELLER", featured: true,
    rating: 4.5, ratingCount: 512,
    specs: [["Type", "Over-ear"], ["ANC", "Adaptive"], ["Battery", "40 h"], ["Codec", "LDAC"]],
  },
];

const BANNERS = [
  {
    title: "Souk-day deals on big appliances",
    subtitle: "Free delivery across Morocco on orders over 999 Dh",
    ctaLabel: "Shop deals", ctaHref: "/category/fridges", slot: "HERO", position: 0,
  },
  {
    title: "0% financing available",
    subtitle: "Pay in 3 — cash on delivery still welcome",
    ctaLabel: "Learn more", ctaHref: "/category/tvs", slot: "STRIP", position: 0,
  },
];

async function main() {
  console.log("Seeding Nutrox…");

  // Wipe (dev only) in FK-safe order.
  await prisma.event.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.productSpec.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.category.deleteMany();
  await prisma.banner.deleteMany();
  await prisma.address.deleteMany();
  await prisma.account.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();

  const categories = new Map<string, string>();
  for (const c of CATEGORIES) {
    const row = await prisma.category.create({ data: c });
    categories.set(c.slug, row.id);
  }

  const brands = new Map<string, string>();
  for (const b of BRANDS) {
    const row = await prisma.brand.create({ data: b });
    brands.set(b.name, row.id);
  }

  for (const p of PRODUCTS) {
    await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        priceCents: MAD(p.price),
        compareAtCents: p.compareAt ? MAD(p.compareAt) : null,
        currency: "MAD",
        sku: p.sku,
        stock: p.stock,
        isFeatured: p.featured ?? false,
        badge: p.badge ?? null,
        ratingAvg: p.rating,
        ratingCount: p.ratingCount,
        freightOnly: p.freightOnly ?? false,
        categoryId: categories.get(p.category)!,
        brandId: brands.get(p.brand)!,
        specs: p.specs
          ? { create: p.specs.map(([label, value], i) => ({ label, value, position: i })) }
          : undefined,
      },
    });
  }

  for (const b of BANNERS) await prisma.banner.create({ data: b });

  // Admin user — provisioned here only (no self-serve path to ADMIN).
  const adminPassword = "admin123"; // change after first login
  await prisma.user.create({
    data: {
      name: "Nutrox Admin",
      email: "admin@nutrox.ma",
      role: "ADMIN",
      passwordHash: await bcrypt.hash(adminPassword, 12),
    },
  });

  // Demo customer
  await prisma.user.create({
    data: {
      name: "Sam Bennani",
      email: "sam@example.ma",
      role: "CUSTOMER",
      passwordHash: await bcrypt.hash("password123", 12),
    },
  });

  console.log(`Seeded ${CATEGORIES.length} categories, ${BRANDS.length} brands, ${PRODUCTS.length} products.`);
  console.log("Admin login: admin@nutrox.ma / admin123");
  console.log("Customer login: sam@example.ma / password123");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
