"use client";

import type { EventType } from "@/lib/enums";

// First-party analytics client — batches events and ships them to
// POST /api/events. Fire-and-forget: analytics must never break the UI.

type EventPayload = {
  type: EventType;
  productId?: string | null;
  orderId?: string | null;
  valueCents?: number | null;
  source?: string | null;
  metadata?: Record<string, unknown> | null;
};

const FLUSH_DELAY = 2000;
const MAX_BATCH = 20; // matches the ingest endpoint's batch cap

let queue: EventPayload[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
let flushHooked = false;

function send(items: EventPayload[]) {
  if (!items.length) return;
  const body = JSON.stringify(items);
  // sendBeacon survives page unloads; fall back to keepalive fetch.
  const beaconOk =
    typeof navigator !== "undefined" &&
    typeof navigator.sendBeacon === "function" &&
    navigator.sendBeacon("/api/events", new Blob([body], { type: "application/json" }));
  if (!beaconOk) {
    fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  }
}

export function flushEvents() {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  while (queue.length) {
    send(queue.splice(0, MAX_BATCH));
  }
}

/** Queue an analytics event. Safe to call anywhere client-side. */
export function track(type: EventType, data: Omit<EventPayload, "type"> = {}) {
  if (typeof window === "undefined") return;
  queue.push({ type, ...data });

  if (!flushHooked) {
    flushHooked = true;
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flushEvents();
    });
  }

  if (queue.length >= MAX_BATCH) {
    flushEvents();
  } else if (!timer) {
    timer = setTimeout(flushEvents, FLUSH_DELAY);
  }
}
