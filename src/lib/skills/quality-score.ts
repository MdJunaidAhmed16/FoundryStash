/**
 * Quality Score Algorithm
 *
 * quality_score = (documentation × 0.40) + (popularity × 0.30) + (maintenance × 0.30)
 *
 * Runs nightly via Vercel Cron Job or can be triggered manually.
 */
import { db } from "@/lib/db";
import { skills } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";

function clamp(val: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, val));
}

function documentationScore(skill: {
  readmeMd: string | null;
  description: string;
  manifest: unknown;
}): number {
  let score = 0;

  // Has README: 40%
  if (skill.readmeMd && skill.readmeMd.length > 200) score += 0.4;
  else if (skill.readmeMd) score += 0.2;

  // Description length: 20%
  if (skill.description.length >= 150) score += 0.2;
  else if (skill.description.length >= 80) score += 0.1;

  // Has examples: 20%
  const manifest = skill.manifest as Record<string, unknown>;
  if (Array.isArray(manifest?.examples) && manifest.examples.length > 0) score += 0.2;

  // Has repository: 10%
  if (manifest?.repository) score += 0.1;

  // Has tool requirements defined: 10%
  if (manifest?.toolRequirements) score += 0.1;

  return clamp(score);
}

function popularityScore(skill: {
  downloadCount: number;
  ratingAvg: string | null;
  ratingCount: number;
}): number {
  // Log-normalized download count (1K downloads = max score for this component)
  const dlScore = clamp(Math.log10(skill.downloadCount + 1) / Math.log10(1001));

  // Rating avg (1–5 normalized to 0–1)
  const ratingVal = skill.ratingAvg ? parseFloat(skill.ratingAvg) : 0;
  const ratingScore = clamp((ratingVal - 1) / 4); // 1→0, 5→1

  // Rating confidence (10+ ratings = full weight)
  const ratingWeight = clamp(skill.ratingCount / 10);

  return clamp(dlScore * 0.5 + ratingScore * ratingWeight * 0.5);
}

function maintenanceScore(skill: {
  updatedAt: Date | null;
  repositoryUrl: string | null;
}): number {
  let score = 0;

  // Has repository: 30%
  if (skill.repositoryUrl) score += 0.3;

  // Update recency (max 70%)
  if (skill.updatedAt) {
    const daysSinceUpdate = (Date.now() - skill.updatedAt.getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceUpdate <= 30) score += 0.7;
    else if (daysSinceUpdate <= 90) score += 0.5;
    else if (daysSinceUpdate <= 180) score += 0.3;
    else if (daysSinceUpdate <= 365) score += 0.1;
  }

  return clamp(score);
}

export function computeQualityScore(skill: {
  readmeMd: string | null;
  description: string;
  manifest: unknown;
  downloadCount: number;
  ratingAvg: string | null;
  ratingCount: number;
  updatedAt: Date | null;
  repositoryUrl: string | null;
}): number {
  const doc = documentationScore(skill);
  const pop = popularityScore(skill);
  const maint = maintenanceScore(skill);

  return clamp(doc * 0.4 + pop * 0.3 + maint * 0.3);
}

/**
 * Weekly trending score:
 * trending = (downloads_7d × 0.6) + (new_ratings_7d × 15) + (rating_delta × 20)
 */
export function computeTrendingScore(
  downloads7d: number,
  newRatings7d: number,
  ratingDelta: number
): number {
  return downloads7d * 0.6 + newRatings7d * 15 + ratingDelta * 20;
}

/**
 * Update quality scores for all published skills.
 * Call from: /api/cron/quality-scores (Vercel Cron)
 */
export async function updateAllQualityScores() {
  const allSkills = await db.select().from(skills);

  let updated = 0;
  for (const skill of allSkills) {
    if (skill.status !== "published") continue;

    const score = computeQualityScore({
      readmeMd: skill.readmeMd,
      description: skill.description,
      manifest: skill.manifest,
      downloadCount: skill.downloadCount,
      ratingAvg: skill.ratingAvg,
      ratingCount: skill.ratingCount,
      updatedAt: skill.updatedAt,
      repositoryUrl: skill.repositoryUrl,
    });

    await db
      .update(skills)
      .set({ qualityScore: score.toFixed(4) })
      .where(eq(skills.id, skill.id));

    updated++;
  }

  return { updated };
}
