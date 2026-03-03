/**
 * Builds a MiniSearch index from all published skills and writes it to
 * public/search-index.json. Run before `next build`.
 *
 * Usage: npx tsx scripts/build-search-index.ts
 */
import "dotenv/config";
import { writeFileSync, mkdirSync } from "fs";
import { join } from "path";
import MiniSearch from "minisearch";
import { getAllSkillsForIndex } from "../src/lib/skills/skills.service";

async function main() {
  console.log("🔍 Building search index...");

  let skillRows: Awaited<ReturnType<typeof getAllSkillsForIndex>> = [];

  try {
    skillRows = await getAllSkillsForIndex();
    console.log(`  Found ${skillRows.length} published skills`);
  } catch (e) {
    // In CI / local without DB, build empty index
    console.warn("  ⚠️  Could not connect to DB, building empty index");
  }

  const miniSearch = new MiniSearch({
    fields: ["displayName", "description", "tags", "category"],
    storeFields: [
      "id",
      "slug",
      "displayName",
      "description",
      "category",
      "tags",
      "skillType",
      "downloadCount",
      "ratingAvg",
    ],
    searchOptions: {
      boost: { displayName: 3, tags: 2, description: 1 },
      fuzzy: 0.2,
      prefix: true,
    },
  });

  const documents = skillRows.map((s) => ({
    id: s.id,
    slug: s.slug,
    displayName: s.displayName,
    description: s.description,
    category: s.category,
    tags: (s.tags ?? []).join(" "),
    skillType: s.skillType,
    downloadCount: s.downloadCount,
    ratingAvg: s.ratingAvg,
  }));

  miniSearch.addAll(documents);

  const indexJson = JSON.stringify(miniSearch.toJSON());

  const outDir = join(process.cwd(), "public");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "search-index.json"), indexJson);

  console.log(
    `✅ Search index written to public/search-index.json (${(indexJson.length / 1024).toFixed(1)} KB)`
  );
  process.exit(0);
}

main().catch((err) => {
  console.error("Failed to build search index:", err);
  process.exit(1);
});
