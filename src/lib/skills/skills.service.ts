import { db } from "@/lib/db";
import {
  skills,
  users,
  skillVersions,
  skillBundles,
  ratings,
  reviews,
  downloadSnapshots,
} from "@/lib/db/schema";
import { eq, desc, asc, sql, and, inArray, like, or } from "drizzle-orm";
import type {
  SkillWithAuthor,
  ListSkillsParams,
  SortOption,
} from "@/types/skill";

const DEFAULT_LIMIT = 24;
const MAX_LIMIT = 100;

// ─── Read ─────────────────────────────────────────────────────────────────────

export async function getSkillBySlug(slug: string) {
  const result = await db
    .select({
      skill: skills,
      author: {
        id: users.id,
        name: users.name,
        username: users.username,
        image: users.image,
      },
    })
    .from(skills)
    .leftJoin(users, eq(skills.authorId, users.id))
    .where(and(eq(skills.slug, slug), eq(skills.status, "published")))
    .limit(1);

  if (!result[0]) return null;
  return result[0];
}

export async function listSkills(params: ListSkillsParams = {}) {
  const {
    category,
    tags,
    skillType,
    sort = "popular",
    page = 1,
    limit = DEFAULT_LIMIT,
    q,
  } = params;

  const safeLimit = Math.min(limit, MAX_LIMIT);
  const offset = (page - 1) * safeLimit;

  const conditions = [eq(skills.status, "published")];

  if (category) {
    conditions.push(eq(skills.category, category));
  }
  if (skillType) {
    conditions.push(eq(skills.skillType, skillType));
  }
  if (q) {
    conditions.push(
      or(
        like(skills.name, `%${q}%`),
        like(skills.displayName, `%${q}%`),
        like(skills.description, `%${q}%`)
      )!
    );
  }

  // Tag filtering (array contains)
  if (tags && tags.length > 0) {
    conditions.push(sql`${skills.tags} && ${tags}::text[]`);
  }

  const orderBy = getSortOrder(sort);

  const [rows, countResult] = await Promise.all([
    db
      .select({
        skill: skills,
        author: {
          id: users.id,
          name: users.name,
          username: users.username,
          image: users.image,
        },
      })
      .from(skills)
      .leftJoin(users, eq(skills.authorId, users.id))
      .where(and(...conditions))
      .orderBy(orderBy)
      .limit(safeLimit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(skills)
      .where(and(...conditions)),
  ]);

  return {
    skills: rows,
    total: Number(countResult[0]?.count ?? 0),
    page,
    limit: safeLimit,
    totalPages: Math.ceil(Number(countResult[0]?.count ?? 0) / safeLimit),
  };
}

function getSortOrder(sort: SortOption) {
  switch (sort) {
    case "popular":
      return desc(skills.downloadCount);
    case "recent":
      return desc(skills.createdAt);
    case "rating":
      return desc(skills.ratingAvg);
    case "trending":
      return desc(skills.trendingScore);
    default:
      return desc(skills.qualityScore);
  }
}

export async function getFeaturedSkills(limit = 6) {
  return db
    .select({
      skill: skills,
      author: {
        id: users.id,
        name: users.name,
        username: users.username,
        image: users.image,
      },
    })
    .from(skills)
    .leftJoin(users, eq(skills.authorId, users.id))
    .where(and(eq(skills.isFeatured, true), eq(skills.status, "published")))
    .orderBy(desc(skills.qualityScore))
    .limit(limit);
}

export async function getRecentSkills(limit = 8) {
  return db
    .select({
      skill: skills,
      author: {
        id: users.id,
        name: users.name,
        username: users.username,
        image: users.image,
      },
    })
    .from(skills)
    .leftJoin(users, eq(skills.authorId, users.id))
    .where(eq(skills.status, "published"))
    .orderBy(desc(skills.createdAt))
    .limit(limit);
}

export async function getSkillsByAuthor(username: string) {
  return db
    .select({
      skill: skills,
      author: {
        id: users.id,
        name: users.name,
        username: users.username,
        image: users.image,
      },
    })
    .from(skills)
    .innerJoin(users, eq(skills.authorId, users.id))
    .where(and(eq(users.username, username), eq(skills.status, "published")))
    .orderBy(desc(skills.downloadCount));
}

export async function getSkillVersions(skillId: string) {
  return db
    .select()
    .from(skillVersions)
    .where(eq(skillVersions.skillId, skillId))
    .orderBy(desc(skillVersions.createdAt));
}

export async function getSkillReviews(skillSlug: string) {
  const skill = await db
    .select({ id: skills.id })
    .from(skills)
    .where(eq(skills.slug, skillSlug))
    .limit(1);

  if (!skill[0]) return [];

  return db
    .select({
      review: reviews,
      user: {
        id: users.id,
        name: users.name,
        username: users.username,
        image: users.image,
      },
    })
    .from(reviews)
    .innerJoin(users, eq(reviews.userId, users.id))
    .where(eq(reviews.skillId, skill[0].id))
    .orderBy(desc(reviews.helpfulCount), desc(reviews.createdAt));
}

export async function getBundleWithSkills(slug: string) {
  const bundle = await getSkillBySlug(slug);
  if (!bundle || bundle.skill.skillType !== "skill-pack") return null;

  const members = await db
    .select({
      skill: skills,
      author: {
        id: users.id,
        name: users.name,
        username: users.username,
        image: users.image,
      },
      position: skillBundles.position,
    })
    .from(skillBundles)
    .innerJoin(skills, eq(skillBundles.skillId, skills.id))
    .leftJoin(users, eq(skills.authorId, users.id))
    .where(eq(skillBundles.bundleId, bundle.skill.id))
    .orderBy(asc(skillBundles.position));

  return { bundle, members };
}

export async function getRelatedSkills(slug: string, limit = 4) {
  const skill = await db
    .select({ category: skills.category, tags: skills.tags, id: skills.id })
    .from(skills)
    .where(eq(skills.slug, slug))
    .limit(1);

  if (!skill[0]) return [];

  return db
    .select({
      skill: skills,
      author: {
        id: users.id,
        name: users.name,
        username: users.username,
        image: users.image,
      },
    })
    .from(skills)
    .leftJoin(users, eq(skills.authorId, users.id))
    .where(
      and(
        eq(skills.category, skill[0].category),
        eq(skills.status, "published"),
        sql`${skills.id} != ${skill[0].id}`
      )
    )
    .orderBy(desc(skills.downloadCount))
    .limit(limit);
}

export async function getAllPublishedSkillIds() {
  return db
    .select({ id: skills.id, slug: skills.slug })
    .from(skills)
    .where(eq(skills.status, "published"));
}

// For search index building
export async function getAllSkillsForIndex() {
  return db
    .select({
      id: skills.id,
      slug: skills.slug,
      name: skills.name,
      displayName: skills.displayName,
      description: skills.description,
      category: skills.category,
      tags: skills.tags,
      skillType: skills.skillType,
      downloadCount: skills.downloadCount,
      ratingAvg: skills.ratingAvg,
    })
    .from(skills)
    .where(eq(skills.status, "published"));
}

export async function getCategoryStats() {
  return db
    .select({
      category: skills.category,
      count: sql<number>`count(*)`,
    })
    .from(skills)
    .where(eq(skills.status, "published"))
    .groupBy(skills.category)
    .orderBy(desc(sql`count(*)`));
}

// ─── Write ────────────────────────────────────────────────────────────────────

export async function upsertSkill(data: {
  id: string;
  slug: string;
  name: string;
  displayName: string;
  version: string;
  description: string;
  skillType: import("@/lib/db/schema").SkillType;
  authorId?: string | null;
  category: string;
  tags: string[];
  license?: string | null;
  repositoryUrl?: string | null;
  iconUrl?: string | null;
  entryPoint?: string;
  manifest: Record<string, unknown>;
  readmeMd?: string | null;
  skillMd?: string | null;
}) {
  return db
    .insert(skills)
    .values({
      ...data,
      status: "published",
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: skills.id,
      set: {
        version: data.version,
        description: data.description,
        manifest: data.manifest,
        readmeMd: data.readmeMd,
        skillMd: data.skillMd,
        tags: data.tags,
        category: data.category,
        repositoryUrl: data.repositoryUrl,
        updatedAt: new Date(),
      },
    })
    .returning();
}

export async function incrementDownload(skillId: string) {
  return db
    .update(skills)
    .set({ downloadCount: sql`${skills.downloadCount} + 1` })
    .where(eq(skills.id, skillId));
}

export async function upsertRating(
  skillId: string,
  userId: string,
  value: number
) {
  await db
    .insert(ratings)
    .values({ skillId, userId, rating: value })
    .onConflictDoUpdate({
      target: [ratings.skillId, ratings.userId],
      set: { rating: value, updatedAt: new Date() },
    });

  // Update denormalized avg + count
  await db.execute(sql`
    UPDATE skills SET
      rating_avg = (SELECT AVG(rating)::numeric(3,2) FROM ratings WHERE skill_id = ${skillId}),
      rating_count = (SELECT COUNT(*) FROM ratings WHERE skill_id = ${skillId})
    WHERE id = ${skillId}
  `);
}

export async function upsertReview(
  skillId: string,
  userId: string,
  data: { title?: string; body: string }
) {
  return db
    .insert(reviews)
    .values({ skillId, userId, ...data })
    .onConflictDoUpdate({
      target: [reviews.skillId, reviews.userId],
      set: { ...data, updatedAt: new Date() },
    })
    .returning();
}

export async function incrementReviewHelpful(reviewId: string) {
  return db
    .update(reviews)
    .set({ helpfulCount: sql`${reviews.helpfulCount} + 1` })
    .where(eq(reviews.id, reviewId));
}

export async function deleteSkill(skillId: string, authorId: string) {
  return db
    .update(skills)
    .set({ status: "deprecated" })
    .where(and(eq(skills.id, skillId), eq(skills.authorId, authorId)));
}
