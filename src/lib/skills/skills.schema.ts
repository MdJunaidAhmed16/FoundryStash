import { z } from "zod";
import { CATEGORY_SLUGS } from "@/config/categories";

export const skillAuthorSchema = z.object({
  name: z.string().min(1),
  handle: z.string().regex(/^[a-zA-Z0-9-]+$/),
  url: z.string().url().optional(),
});

export const skillTypeSchema = z.enum([
  "prompt-template",
  "tool-chain",
  "system-prompt",
  "knowledge-base",
  "skill-pack",
  "agent-workflow",
  "formatter",
]);

export const skillManifestSchema = z.object({
  $schema: z.string().optional(),
  name: z
    .string()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9-]+$/, "Name must be kebab-case (lowercase, hyphens only)"),
  displayName: z.string().min(2).max(80),
  version: z
    .string()
    .regex(/^\d+\.\d+\.\d+$/, "Version must be semver (e.g. 1.0.0)"),
  description: z.string().min(20).max(280),
  skillType: skillTypeSchema,
  author: skillAuthorSchema,
  license: z.string().min(1),
  repository: z.string().url().optional(),
  icon: z.string().optional(),
  category: z.enum(CATEGORY_SLUGS as [string, ...string[]]),
  tags: z
    .array(z.string().regex(/^[a-z0-9-]+$/))
    .max(10)
    .default([]),
  engines: z.object({ claude: z.string().optional() }).optional(),
  platforms: z
    .array(z.enum(["web", "api", "desktop", "mobile"]))
    .optional(),
  toolRequirements: z
    .object({
      required: z.array(z.string()).default([]),
      optional: z.array(z.string()).optional(),
    })
    .optional(),
  inputSchema: z.record(z.unknown()).optional(),
  outputSchema: z.record(z.unknown()).optional(),
  metrics: z
    .object({
      estimatedTokens: z
        .object({ typical: z.number().int(), max: z.number().int() })
        .optional(),
      estimatedToolCalls: z
        .object({ typical: z.number().int(), max: z.number().int() })
        .optional(),
    })
    .optional(),
  dependencies: z.record(z.string()).optional(),
  skillPack: z.array(z.string()).nullable().optional(),
  bundleMembership: z.array(z.string()).optional(),
  entryPoint: z.string().optional().default("skill.md"),
  files: z.array(z.string()).optional(),
  examples: z
    .array(
      z.object({
        title: z.string(),
        input: z.record(z.unknown()),
        output: z.string().optional(),
      })
    )
    .optional(),
});

export type SkillManifestInput = z.infer<typeof skillManifestSchema>;

// Form submission schema (for dashboard submit form)
export const submitSkillSchema = z.object({
  manifest: skillManifestSchema,
  readmeMd: z.string().optional(),
  skillMd: z
    .string()
    .min(1, "Skill content (skill.md) is required"),
});

export type SubmitSkillInput = z.infer<typeof submitSkillSchema>;
