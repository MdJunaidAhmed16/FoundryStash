import type { SkillType, SkillStatus } from "@/lib/db/schema";

export type { SkillType, SkillStatus };

export interface SkillAuthor {
  name: string;
  handle: string;
  url?: string;
}

export interface SkillToolRequirements {
  required: string[];
  optional?: string[];
}

export interface SkillMetrics {
  estimatedTokens?: {
    typical: number;
    max: number;
  };
  estimatedToolCalls?: {
    typical: number;
    max: number;
  };
}

export interface SkillExample {
  title: string;
  input: Record<string, unknown>;
  output?: string;
}

export interface SkillManifest {
  $schema?: string;
  name: string;
  displayName: string;
  version: string;
  description: string;
  skillType: SkillType;
  author: SkillAuthor;
  license: string;
  repository?: string;
  icon?: string;
  category: string;
  tags: string[];
  engines?: { claude?: string };
  platforms?: string[];
  toolRequirements?: SkillToolRequirements;
  inputSchema?: Record<string, unknown>;
  outputSchema?: Record<string, unknown>;
  metrics?: SkillMetrics;
  dependencies?: Record<string, string>;
  skillPack?: string[] | null;
  bundleMembership?: string[];
  entryPoint?: string;
  files?: string[];
  examples?: SkillExample[];
}

// Skill row shape (matches Drizzle select from skills table)
export interface SkillRow {
  id: string;
  slug: string;
  name: string;
  displayName: string;
  version: string;
  description: string;
  skillType: SkillType;
  category: string;
  tags: string[] | null;
  license: string | null;
  repositoryUrl: string | null;
  iconUrl: string | null;
  entryPoint: string | null;
  manifest: unknown;
  readmeMd: string | null;
  skillMd: string | null;
  downloadCount: number;
  ratingAvg: string | null;
  ratingCount: number;
  qualityScore: string | null;
  trendingScore: string | null;
  isFeatured: boolean | null;
  status: SkillStatus;
  authorId: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface AuthorInfo {
  id: string;
  name: string | null;
  username: string | null;
  image: string | null;
}

// Shape returned by skills.service functions
export interface SkillWithAuthor {
  skill: SkillRow;
  author: AuthorInfo | null;
}

export type SortOption = "relevance" | "popular" | "recent" | "rating" | "trending";

export interface ListSkillsParams {
  category?: string;
  tags?: string[];
  skillType?: SkillType;
  sort?: SortOption;
  page?: number;
  limit?: number;
  q?: string;
}
