import { NextResponse } from "next/server";
import { isDbConfigured } from "@/health/db";
import { todayIST } from "@/lib/growth/dates";
import { isSiteStep } from "@/lib/growth/funnel-map";
import { countStep } from "@/lib/growth/funnel-steps";

// The website's own funnel counter (see funnel-map.ts). The browser sends one step name at a time;
// nothing about the visitor is read or stored. A per-address cap keeps one person from inflating it.

const recent = new Map<string, number[]>();
const LIMIT = 40; // a visit sends at most 6 steps; 40 in 10 minutes is a lot of real browsing

function limited(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) recent.clear();
  return hits.length > LIMIT;
}

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|whatsapp\//i;

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { step?: unknown } | null;
  if (!body || !isSiteStep(body.step)) return NextResponse.json({ error: "Invalid step" }, { status: 400 });
  if (BOT.test(req.headers.get("user-agent") ?? "")) return new NextResponse(null, { status: 204 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip) || !isDbConfigured) return new NextResponse(null, { status: 204 });
  try {
    await countStep(todayIST(), body.step);
  } catch (e) {
    console.error("funnel step not counted", e);
  }
  return new NextResponse(null, { status: 204 });
}
