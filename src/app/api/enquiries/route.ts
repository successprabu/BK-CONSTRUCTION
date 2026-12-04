import { NextResponse } from "next/server";
import { addEnquiry } from "@/lib/enquiries/store";
import { validateEnquiry } from "@/lib/enquiries/validate";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY = 16 * 1024;

export async function POST(req: Request) {
  if (!req.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({ error: "Unsupported content type" }, { status: 415 });
  }
  const ip = clientIp(req.headers);
  const limit = rateLimit(`enquiry:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json({ error: "rate" }, { status: 429, headers: { "Retry-After": String(limit.retryAfter) } });
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY) return NextResponse.json({ error: "Too large" }, { status: 413 });
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const result = validateEnquiry(body);
  if (!result.ok) {
    // Bots get a normal-looking reply so they do not adapt; nothing is stored.
    if (result.spam) return NextResponse.json({ id: "BK-RECEIVED" }, { status: 200 });
    return NextResponse.json({ errors: result.errors }, { status: 422 });
  }

  try {
    const enquiry = await addEnquiry(result.data);
    return NextResponse.json({ id: enquiry.id }, { status: 201 });
  } catch (err) {
    console.error("[enquiries] failed to save", err);
    return NextResponse.json({ error: "Could not save enquiry" }, { status: 500 });
  }
}
