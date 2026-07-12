import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export async function GET(req: Request) {
  try {
    if (!rateLimit(`suggest:${clientIp(req)}`, 60, 60_000).ok) {
      return NextResponse.json({ error: "Too Many Requests" }, { status: 429 });
    }

    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q")?.trim() || "").slice(0, 60);

    if (!q || q.length < 2) {
      return NextResponse.json({ products: [], categories: [] });
    }

    const [products, categories] = await Promise.all([
      prisma.product.findMany({
        where: {
          isActive: true,
          OR: [
            { name: { contains: q } },
            { sku: { contains: q } },
            { brand: { name: { contains: q } } },
          ],
        },
        take: 5,
        select: {
          id: true,
          name: true,
          slug: true,
          priceCents: true,
          brand: { select: { name: true } },
          category: { select: { iconKey: true } },
          images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
        },
      }),
      prisma.category.findMany({
        where: {
          name: { contains: q },
        },
        take: 3,
        select: {
          id: true,
          name: true,
          slug: true,
        },
      }),
    ]);

    const formattedProducts = products.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      priceCents: p.priceCents,
      brandName: p.brand?.name ?? null,
      imageUrl: p.images[0]?.url ?? null,
      sceneKey: p.category?.iconKey ?? null,
    }));

    return NextResponse.json({
      products: formattedProducts,
      categories,
    });
  } catch (error) {
    console.error("Search suggest error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
