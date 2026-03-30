import { NextResponse } from "next/server";
import { refreshMetrics } from "@/lib/scheduler/refresh";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const metrics = await refreshMetrics(false);
    return NextResponse.json(metrics, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to load metrics", details: String(error) },
      { status: 500 }
    );
  }
}
