import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { z } from "zod";
import { EVENT_TYPES } from "@/lib/enums";

const eventItemSchema = z.object({
  type: z.enum(EVENT_TYPES),
  productId: z.string().optional().nullable(),
  orderId: z.string().optional().nullable(),
  valueCents: z.number().int().optional().nullable(),
  source: z.string().optional().nullable(),
  metadata: z.any().optional().nullable(), // Can be object, string, or null
});

// Cap batch size so a single request can't insert an unbounded number of rows.
const payloadSchema = z.union([eventItemSchema, z.array(eventItemSchema).min(1).max(20)]);

// Simplest IP-based rate limiting in memory (resets on reload, fine for single instance)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const LIMIT = 100; // max events per minute per IP
const WINDOW = 60 * 1000; // 1 minute

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const data = rateLimitMap.get(ip);

  if (!data || now > data.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + WINDOW });
    return true;
  }

  if (data.count >= LIMIT) {
    return false;
  }

  data.count += 1;
  return true;
}

export async function POST(req: Request) {
  try {
    // Basic IP identification for rate limit
    const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "anonymous";
    if (!checkRateLimit(ip)) {
      return new Response("Too Many Requests", { status: 429 });
    }

    const session = await auth();
    const cookieStore = await cookies();
    let sessionId = cookieStore.get("nx_sid")?.value;

    if (!sessionId) {
      sessionId = "sid_" + Math.random().toString(36).substring(2) + Date.now().toString(36);
      cookieStore.set("nx_sid", sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 365, // 1 year
        sameSite: "lax",
        path: "/",
      });
    }

    const body = await req.json();
    const parsed = payloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload format" }, { status: 400 });
    }

    const items = Array.isArray(parsed.data) ? parsed.data : [parsed.data];

    // Bulk insert the events
    const createdEvents = await Promise.all(
      items.map((item) => {
        const metadataStr = item.metadata
          ? typeof item.metadata === "string"
            ? item.metadata
            : JSON.stringify(item.metadata)
          : null;

        return prisma.event.create({
          data: {
            type: item.type,
            sessionId,
            userId: session?.user?.id ?? null,
            productId: item.productId ?? null,
            orderId: item.orderId ?? null,
            valueCents: item.valueCents ?? null,
            source: item.source ?? null,
            metadata: metadataStr,
          },
        });
      })
    );

    return NextResponse.json({ ok: true, count: createdEvents.length });
  } catch (error) {
    console.error("Event ingest error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
