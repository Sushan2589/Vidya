import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSiteStats, updateSiteStats } from "@/lib/db/stats";
import { siteStatsSchema } from "@/lib/validations/stats";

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
    console.error("GET /api/admin/stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

async function handleUpdate(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = siteStatsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid stats data" },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const updated = await updateSiteStats(parsed.data);

    // Revalidate server-rendered routes so live numbers reflect immediately
    try {
      revalidatePath("/", "page");
      revalidatePath("/admin", "page");
      revalidatePath("/admin/stats", "page");
    } catch (e) {
      console.warn("revalidatePath warning:", e);
    }

    return NextResponse.json(
      { success: true, stats: updated },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update stats";
    console.error("Update /api/admin/stats error:", error);
    return NextResponse.json(
      { error: message || "Failed to update stats" },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

export async function PUT(req: NextRequest) {
  return handleUpdate(req);
}

export async function POST(req: NextRequest) {
  return handleUpdate(req);
}
