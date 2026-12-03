import { z } from "zod";

const parseFlexibleNumber = (val: unknown): number => {
  if (typeof val === "number") return val;
  if (typeof val === "string") {
    const cleaned = val.replace(/[^0-9]/g, "");
    return cleaned === "" ? NaN : Number(cleaned);
  }
  return Number(val);
};

export const siteStatsSchema = z.object({
  studentsGuided: z.preprocess(
    parseFlexibleNumber,
    z.number().int().nonnegative()
  ),
  totalWorkshops: z.preprocess(
    parseFlexibleNumber,
    z.number().int().nonnegative()
  ),
  provincesReached: z.preprocess(
    parseFlexibleNumber,
    z.number().int().nonnegative()
  ),
  volunteers: z.preprocess(
    parseFlexibleNumber,
    z.number().int().nonnegative()
  ),
});

export type SiteStatsInput = z.infer<typeof siteStatsSchema>;
