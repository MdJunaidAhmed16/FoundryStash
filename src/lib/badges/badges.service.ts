import { db } from "@/lib/db";
import { badges, skills } from "@/lib/db/schema";
import { eq, and, count } from "drizzle-orm";
import type { BadgeType } from "@/lib/db/schema";

export async function getUserBadges(userId: string) {
  return db.select().from(badges).where(eq(badges.userId, userId));
}

/**
 * Evaluate and award any newly earned badges for a user.
 * Call after: skill publish, rating received, etc.
 */
export async function evaluateAndAwardBadges(userId: string) {
  const [existingBadges, skillCount] = await Promise.all([
    getUserBadges(userId),
    db
      .select({ count: count() })
      .from(skills)
      .where(and(eq(skills.authorId, userId), eq(skills.status, "published"))),
  ]);

  const existingTypes = new Set(existingBadges.map((b) => b.badgeType));
  const numSkills = Number(skillCount[0]?.count ?? 0);
  const toAward: BadgeType[] = [];

  if (numSkills >= 1 && !existingTypes.has("first-skill")) {
    toAward.push("first-skill");
  }
  if (numSkills >= 5 && !existingTypes.has("five-skills")) {
    toAward.push("five-skills");
  }
  if (numSkills >= 10 && !existingTypes.has("ten-skills")) {
    toAward.push("ten-skills");
  }

  // Check for bundle author
  const bundles = await db
    .select({ count: count() })
    .from(skills)
    .where(and(eq(skills.authorId, userId), eq(skills.skillType, "skill-pack"), eq(skills.status, "published")));
  if (Number(bundles[0]?.count ?? 0) >= 1 && !existingTypes.has("bundle-author")) {
    toAward.push("bundle-author");
  }

  if (toAward.length > 0) {
    await db.insert(badges).values(
      toAward.map((badgeType) => ({ userId, badgeType }))
    ).onConflictDoNothing();
  }

  return toAward;
}

export const BADGE_METADATA: Record<BadgeType, { label: string; emoji: string; description: string }> = {
  "first-skill": {
    label: "First Skill",
    emoji: "🌱",
    description: "Published your first skill",
  },
  "five-skills": {
    label: "Prolific Contributor",
    emoji: "⚡",
    description: "Published 5 or more skills",
  },
  "ten-skills": {
    label: "Power Contributor",
    emoji: "🔥",
    description: "Published 10 or more skills",
  },
  "top-rated": {
    label: "Top Rated",
    emoji: "⭐",
    description: "A skill with 4.5+ stars and 10+ ratings",
  },
  "power-user": {
    label: "Power User",
    emoji: "💎",
    description: "Awarded to exceptional community members",
  },
  "bundle-author": {
    label: "Bundle Author",
    emoji: "📦",
    description: "Created a skill bundle",
  },
  "trusted-contributor": {
    label: "Trusted Contributor",
    emoji: "✅",
    description: "Skills auto-publish after CI checks",
  },
};
