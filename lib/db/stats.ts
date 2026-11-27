import db, { migrateSiteStatsTable } from "@/lib/db";

export interface SiteStats {
  studentsGuided: number;
  provincesReached: number;
  volunteers: number;
  updatedAt?: number;
}

export const DEFAULT_SITE_STATS: SiteStats = {
  studentsGuided: 11500,
  provincesReached: 6,
  volunteers: 120,
};

type DbRow = Record<string, unknown> | unknown[];

function toValues(row: DbRow): unknown[] {
  return Array.isArray(row) ? row : Object.values(row);
}

export async function getSiteStats(): Promise<SiteStats> {
  try {
    let result = await db.execute(
      "SELECT students_guided, provinces_reached, volunteers, updated_at FROM site_stats WHERE id = 1"
    );

    if (!result.rows || result.rows.length === 0) {
      // Might not have id=1 row or table is fresh
      await migrateSiteStatsTable();
      result = await db.execute(
        "SELECT students_guided, provinces_reached, volunteers, updated_at FROM site_stats WHERE id = 1"
      );
    }

    if (!result.rows || result.rows.length === 0) {
      return DEFAULT_SITE_STATS;
    }

    const row = result.rows[0];
    const v = toValues(row);
    const r = typeof row === "object" && row !== null ? (row as Record<string, unknown>) : {};

    return {
      studentsGuided: Number(
        r.students_guided ?? v[0] ?? DEFAULT_SITE_STATS.studentsGuided
      ),
      provincesReached: Number(
        r.provinces_reached ?? v[1] ?? DEFAULT_SITE_STATS.provincesReached
      ),
      volunteers: Number(
        r.volunteers ?? v[2] ?? DEFAULT_SITE_STATS.volunteers
      ),
      updatedAt: Number(r.updated_at ?? v[3] ?? 0),
    };
  } catch (error) {
    console.warn("First attempt getSiteStats failed, migrating table:", error);
    try {
      await migrateSiteStatsTable();
      const retryResult = await db.execute(
        "SELECT students_guided, provinces_reached, volunteers, updated_at FROM site_stats WHERE id = 1"
      );
      if (retryResult.rows && retryResult.rows.length > 0) {
        const row = retryResult.rows[0];
        const v = toValues(row);
        const r = typeof row === "object" && row !== null ? (row as Record<string, unknown>) : {};
        return {
          studentsGuided: Number(
            r.students_guided ?? v[0] ?? DEFAULT_SITE_STATS.studentsGuided
          ),
          provincesReached: Number(
            r.provinces_reached ?? v[1] ?? DEFAULT_SITE_STATS.provincesReached
          ),
          volunteers: Number(
            r.volunteers ?? v[2] ?? DEFAULT_SITE_STATS.volunteers
          ),
          updatedAt: Number(r.updated_at ?? v[3] ?? 0),
        };
      }
    } catch (retryError) {
      console.error("Retry getSiteStats after migration also failed:", retryError);
    }
    return DEFAULT_SITE_STATS;
  }
}

export async function updateSiteStats(stats: {
  studentsGuided: number;
  provincesReached: number;
  volunteers: number;
}): Promise<SiteStats> {
  const now = Date.now();
  try {
    await db.execute({
      sql: `
        INSERT OR REPLACE INTO site_stats (id, students_guided, provinces_reached, volunteers, updated_at)
        VALUES (1, ?, ?, ?, ?)
      `,
      args: [stats.studentsGuided, stats.provincesReached, stats.volunteers, now],
    });
  } catch (error) {
    console.warn("Direct updateSiteStats failed, repairing schema and retrying:", error);
    await migrateSiteStatsTable();
    await db.execute({
      sql: `
        INSERT OR REPLACE INTO site_stats (id, students_guided, provinces_reached, volunteers, updated_at)
        VALUES (1, ?, ?, ?, ?)
      `,
      args: [stats.studentsGuided, stats.provincesReached, stats.volunteers, now],
    });
  }

  return {
    studentsGuided: stats.studentsGuided,
    provincesReached: stats.provincesReached,
    volunteers: stats.volunteers,
    updatedAt: now,
  };
}
