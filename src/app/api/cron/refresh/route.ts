import { NextRequest, NextResponse } from "next/server";
import { refreshMetrics } from "@/lib/scheduler/refresh";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");

  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const metrics = await refreshMetrics(true);
  return NextResponse.json({ ok: true, refreshedAt: metrics.refreshedAt });
}
