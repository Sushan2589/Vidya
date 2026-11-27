import { NextResponse } from "next/server";
import { getSiteStats } from "@/lib/db/stats";

export const dynamic = "force-dynamic";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
};

export async function GET() {
  try {
    const stats = await getSiteStats();
    return NextResponse.json(stats, { headers: NO_CACHE_HEADERS });
  } catch (error) {
    console.error("GET /api/stats failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
