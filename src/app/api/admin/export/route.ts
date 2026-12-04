import { getSession } from "@/lib/auth";
import { enquiriesToCsv } from "@/lib/csv";
import { listEnquiries } from "@/lib/enquiries/store";
import { STATUSES } from "@/lib/enquiries/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!(await getSession())) return new Response("Unauthorized", { status: 401 });
  const status = new URL(req.url).searchParams.get("status");
  let rows = await listEnquiries();
  if (status && (STATUSES as readonly string[]).includes(status)) rows = rows.filter((r) => r.status === status);
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(enquiriesToCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bk-enquiries-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
