/**
 * Publishes a skill directory to the database.
 * Usage: npx tsx scripts/publish-skill.ts skills/<category>/<skill-id>
 *
 * Called by the GitHub Actions publish workflow after a PR is merged.
 */
import { config } from "dotenv";
config({ path: ".env.local" });
import { readFileSync, existsSync } from "fs";
import { join, resolve } from "path";
import { upsertSkill } from "../src/lib/skills/skills.service";
import { db } from "../src/lib/db";
import { users } from "../src/lib/db/schema";
import { eq } from "drizzle-orm";

const skillDir = process.argv[2];
if (!skillDir) {
  console.error("Usage: npx tsx scripts/publish-skill.ts <skill-directory>");
  process.exit(1);
}

const fullPath = resolve(process.cwd(), skillDir);

async function main() {
  console.log(`📦 Publishing ${skillDir}...`);

  const manifest = JSON.parse(readFileSync(join(fullPath, "skill.json"), "utf-8"));
  const readmeMd = existsSync(join(fullPath, "README.md"))
    ? readFileSync(join(fullPath, "README.md"), "utf-8")
    : null;
  const entryPoint = manifest.entryPoint ?? "skill.md";
  const skillMd = existsSync(join(fullPath, entryPoint))
    ? readFileSync(join(fullPath, entryPoint), "utf-8")
    : null;

  // Find author by GitHub handle
  let authorId: string | null = null;
  if (manifest.author?.handle) {
    const user = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, manifest.author.handle))
      .limit(1);
    authorId = user[0]?.id ?? null;
  }

  const slug = manifest.name.toLowerCase().replace(/[^a-z0-9-]/g, "-");

  await upsertSkill({
    id: manifest.name,
    slug,
    name: manifest.name,
    displayName: manifest.displayName,
    version: manifest.version,
    description: manifest.description,
    skillType: manifest.skillType,
    authorId,
    category: manifest.category,
    tags: manifest.tags ?? [],
    license: manifest.license ?? null,
    repositoryUrl: manifest.repository ?? null,
    entryPoint,
    manifest,
    readmeMd,
    skillMd,
  });

  console.log(`✅ Published ${manifest.name}@${manifest.version}`);
  process.exit(0);
}

main().catch((err) => {
  console.error("Failed to publish skill:", err);
  process.exit(1);
});
