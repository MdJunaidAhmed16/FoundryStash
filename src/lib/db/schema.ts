import {
  pgTable,
  text,
  integer,
  smallint,
  numeric,
  boolean,
  uuid,
  timestamp,
  jsonb,
  primaryKey,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ─── Auth.js required tables ─────────────────────────────────────────────────

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
  username: text("username").unique(),
  bio: text("bio"),
  websiteUrl: text("website_url"),
  isTrustedContributor: boolean("is_trusted_contributor").default(false),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow(),
});

export const accounts = pgTable(
  "accounts",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({ columns: [account.provider, account.providerAccountId] }),
  ]
);

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.identifier, vt.token] })]
);

// ─── Skills ───────────────────────────────────────────────────────────────────

export const skillTypeEnum = [
  "prompt-template",
  "tool-chain",
  "system-prompt",
  "knowledge-base",
  "skill-pack",
  "agent-workflow",
  "formatter",
] as const;

export type SkillType = (typeof skillTypeEnum)[number];

export const skillStatusEnum = ["published", "draft", "deprecated"] as const;
export type SkillStatus = (typeof skillStatusEnum)[number];

export const skills = pgTable(
  "skills",
  {
    id: text("id").primaryKey(), // e.g. "web-research-assistant"
    slug: text("slug").unique().notNull(),
    name: text("name").notNull(),
    displayName: text("display_name").notNull(),
    version: text("version").notNull(),
    description: text("description").notNull(),
    skillType: text("skill_type").notNull().$type<SkillType>(),
    authorId: uuid("author_id").references(() => users.id, {
      onDelete: "set null",
    }),
    category: text("category").notNull(),
    tags: text("tags").array().default([]),
    license: text("license"),
    repositoryUrl: text("repository_url"),
    iconUrl: text("icon_url"),
    entryPoint: text("entry_point").default("skill.md"),
    manifest: jsonb("manifest").notNull(),
    readmeMd: text("readme_md"),
    skillMd: text("skill_md"),
    downloadCount: integer("download_count").default(0).notNull(),
    ratingAvg: numeric("rating_avg", { precision: 3, scale: 2 }).default("0"),
    ratingCount: integer("rating_count").default(0).notNull(),
    qualityScore: numeric("quality_score", { precision: 5, scale: 4 }).default(
      "0"
    ),
    trendingScore: numeric("trending_score", {
      precision: 10,
      scale: 4,
    }).default("0"),
    isFeatured: boolean("is_featured").default(false),
    status: text("status").notNull().$type<SkillStatus>().default("published"),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow(),
  },
  (t) => [
    index("skills_category_idx").on(t.category),
    index("skills_status_idx").on(t.status),
    index("skills_skill_type_idx").on(t.skillType),
    index("skills_download_count_idx").on(t.downloadCount),
    index("skills_rating_avg_idx").on(t.ratingAvg),
    index("skills_trending_score_idx").on(t.trendingScore),
    index("skills_is_featured_idx").on(t.isFeatured),
  ]
);

export const skillVersions = pgTable(
  "skill_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    skillId: text("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    version: text("version").notNull(),
    changelog: text("changelog"),
    manifest: jsonb("manifest").notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow(),
  },
  (t) => [uniqueIndex("skill_versions_skill_version_idx").on(t.skillId, t.version)]
);

export const skillBundles = pgTable(
  "skill_bundles",
  {
    bundleId: text("bundle_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    skillId: text("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    position: integer("position").default(0),
  },
  (t) => [primaryKey({ columns: [t.bundleId, t.skillId] })]
);

export const ratings = pgTable(
  "ratings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    skillId: text("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    rating: smallint("rating").notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow(),
  },
  (t) => [uniqueIndex("ratings_skill_user_idx").on(t.skillId, t.userId)]
);

export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    skillId: text("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title"),
    body: text("body").notNull(),
    helpfulCount: integer("helpful_count").default(0),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow(),
  },
  (t) => [uniqueIndex("reviews_skill_user_idx").on(t.skillId, t.userId)]
);

// ─── Phase 3: Badges ──────────────────────────────────────────────────────────

export const badgeTypeEnum = [
  "first-skill",
  "five-skills",
  "ten-skills",
  "top-rated",
  "power-user",
  "bundle-author",
  "trusted-contributor",
] as const;

export type BadgeType = (typeof badgeTypeEnum)[number];

export const badges = pgTable(
  "badges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    badgeType: text("badge_type").notNull().$type<BadgeType>(),
    awardedAt: timestamp("awarded_at", { mode: "date" }).defaultNow(),
  },
  (t) => [uniqueIndex("badges_user_type_idx").on(t.userId, t.badgeType)]
);

// ─── Weekly download snapshots for trending ───────────────────────────────────

export const downloadSnapshots = pgTable("download_snapshots", {
  id: uuid("id").primaryKey().defaultRandom(),
  skillId: text("skill_id")
    .notNull()
    .references(() => skills.id, { onDelete: "cascade" }),
  weekStart: timestamp("week_start", { mode: "date" }).notNull(),
  downloads: integer("downloads").default(0).notNull(),
  newRatings: integer("new_ratings").default(0).notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow(),
});

// ─── Relations ────────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ many }) => ({
  skills: many(skills),
  ratings: many(ratings),
  reviews: many(reviews),
  badges: many(badges),
  accounts: many(accounts),
  sessions: many(sessions),
}));

export const skillsRelations = relations(skills, ({ one, many }) => ({
  author: one(users, { fields: [skills.authorId], references: [users.id] }),
  versions: many(skillVersions),
  ratings: many(ratings),
  reviews: many(reviews),
  bundleMembers: many(skillBundles, { relationName: "bundle" }),
  memberOf: many(skillBundles, { relationName: "member" }),
  downloadSnapshots: many(downloadSnapshots),
}));

export const ratingsRelations = relations(ratings, ({ one }) => ({
  skill: one(skills, { fields: [ratings.skillId], references: [skills.id] }),
  user: one(users, { fields: [ratings.userId], references: [users.id] }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  skill: one(skills, { fields: [reviews.skillId], references: [skills.id] }),
  user: one(users, { fields: [reviews.userId], references: [users.id] }),
}));
