import db, { migrateSiteStatsTable } from "@/lib/db";

export interface SiteStats {
  studentsGuided: number;
  totalWorkshops: number;
  provincesReached: number;
  volunteers: number;
  updatedAt?: number;
}

export const DEFAULT_SITE_STATS: SiteStats = {
  studentsGuided: 11500,
  totalWorkshops: 132,
  provincesReached: 6,
  volunteers: 120,
};

type DbRow = Record<string, unknown> | unknown[];

function toValues(row: DbRow): unknown[] {
  return Array.isArray(row) ? row : Object.values(row);
}

function mapRowToStats(row: DbRow): SiteStats {
  const v = toValues(row);
  const r = typeof row === "object" && row !== null ? (row as Record<string, unknown>) : {};

  return {
    studentsGuided: Number(
      r.students_guided ?? v[0] ?? DEFAULT_SITE_STATS.studentsGuided
    ),
    totalWorkshops: Number(
      r.total_workshops ?? v[1] ?? DEFAULT_SITE_STATS.totalWorkshops
    ),
    provincesReached: Number(
      r.provinces_reached ?? v[2] ?? DEFAULT_SITE_STATS.provincesReached
    ),
    volunteers: Number(
      r.volunteers ?? v[3] ?? DEFAULT_SITE_STATS.volunteers
    ),
    updatedAt: Number(r.updated_at ?? v[4] ?? 0),
  };
}

export async function getSiteStats(): Promise<SiteStats> {
  const query =
    "SELECT students_guided, total_workshops, provinces_reached, volunteers, updated_at FROM site_stats WHERE id = 1";

  try {
    let result = await db.execute(query);

    if (!result.rows || result.rows.length === 0) {
      await migrateSiteStatsTable();
      result = await db.execute(query);
    }

    if (!result.rows || result.rows.length === 0) {
      return DEFAULT_SITE_STATS;
    }

    return mapRowToStats(result.rows[0]);
  } catch (error) {
    console.warn("First attempt getSiteStats failed, migrating table:", error);
    try {
      await migrateSiteStatsTable();
      const retryResult = await db.execute(query);
      if (retryResult.rows && retryResult.rows.length > 0) {
        return mapRowToStats(retryResult.rows[0]);
      }
    } catch (retryError) {
      console.error("Retry getSiteStats after migration also failed:", retryError);
    }
    return DEFAULT_SITE_STATS;
  }
}

export async function updateSiteStats(stats: {
  studentsGuided: number;
  totalWorkshops: number;
  provincesReached: number;
  volunteers: number;
}): Promise<SiteStats> {
  const now = Date.now();
  const sql = `
    INSERT OR REPLACE INTO site_stats (id, students_guided, total_workshops, provinces_reached, volunteers, updated_at)
    VALUES (1, ?, ?, ?, ?, ?)
  `;
  const args = [
    stats.studentsGuided,
    stats.totalWorkshops,
    stats.provincesReached,
    stats.volunteers,
    now,
  ];

  try {
    await db.execute({ sql, args });
  } catch (error) {
    console.warn("Direct updateSiteStats failed, repairing schema and retrying:", error);
    await migrateSiteStatsTable();
    await db.execute({ sql, args });
  }

  return {
    studentsGuided: stats.studentsGuided,
    totalWorkshops: stats.totalWorkshops,
    provincesReached: stats.provincesReached,
    volunteers: stats.volunteers,
    updatedAt: now,
  };
}
