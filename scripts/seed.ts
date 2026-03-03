/**
 * Seeds the database with real Claude skills from the skills/ directory.
 * Usage: npm run db:seed
 */
import { readdirSync, existsSync, readFileSync } from "fs";
import { join } from "path";
import { upsertSkill } from "../src/lib/skills/skills.service";

const SKILLS_ROOT = join(process.cwd(), "skills");

async function main() {
  if (!existsSync(SKILLS_ROOT)) {
    console.log("No skills/ directory found. Create skills/<category>/<skill-id>/ to seed.");
    process.exit(0);
  }

  const categories = readdirSync(SKILLS_ROOT);
  let seeded = 0;
  let errors = 0;

  for (const category of categories) {
    const categoryPath = join(SKILLS_ROOT, category);
    const skillDirs = readdirSync(categoryPath).filter((d) => {
      return existsSync(join(categoryPath, d, "skill.json"));
    });

    for (const skillDir of skillDirs) {
      const fullPath = join(categoryPath, skillDir);
      try {
        const manifest = JSON.parse(readFileSync(join(fullPath, "skill.json"), "utf-8"));
        const readmeMd = existsSync(join(fullPath, "README.md"))
          ? readFileSync(join(fullPath, "README.md"), "utf-8")
          : null;
        const entryPoint = manifest.entryPoint ?? "skill.md";
        const skillMd = existsSync(join(fullPath, entryPoint))
          ? readFileSync(join(fullPath, entryPoint), "utf-8")
          : null;

        const slug = manifest.name.toLowerCase().replace(/[^a-z0-9-]/g, "-");

        await upsertSkill({
          id: manifest.name,
          slug,
          name: manifest.name,
          displayName: manifest.displayName,
          version: manifest.version,
          description: manifest.description,
          skillType: manifest.skillType,
          authorId: null,
          category: manifest.category,
          tags: manifest.tags ?? [],
          license: manifest.license ?? null,
          repositoryUrl: manifest.repository ?? null,
          entryPoint,
          manifest,
          readmeMd,
          skillMd,
        });

        console.log(`  ✅ ${manifest.name}@${manifest.version}`);
        seeded++;
      } catch (err) {
        console.error(`  ❌ ${skillDir}: ${err instanceof Error ? err.message : String(err)}`);
        errors++;
      }
    }
  }

  console.log(`\nSeeded ${seeded} skills${errors > 0 ? `, ${errors} failed` : ""}.`);
  process.exit(errors > 0 ? 1 : 0);
}

main();
