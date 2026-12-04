import { NextResponse } from "next/server";
import { getSession, isSameOrigin } from "@/lib/auth";
import { updateEnquiry } from "@/lib/enquiries/store";
import { STATUSES, type EnquiryStatus } from "@/lib/enquiries/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await isSameOrigin(req))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  if (!/^BK-\d{8}-[A-Z0-9]{5}$/.test(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body: { status?: unknown; remark?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const status = typeof body.status === "string" && (STATUSES as readonly string[]).includes(body.status) ? (body.status as EnquiryStatus) : undefined;
  const remark = typeof body.remark === "string" ? body.remark.trim().slice(0, 1000) : "";
  if (!status && !remark) return NextResponse.json({ error: "Nothing to update" }, { status: 400 });

  const updated = await updateEnquiry(id, { status, remark: remark || undefined });
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ enquiry: updated });
}
