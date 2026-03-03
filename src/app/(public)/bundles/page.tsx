import type { Metadata } from "next";
import { listSkills } from "@/lib/skills/skills.service";
import { SkillCard } from "@/components/skills/skill-card";

export const metadata: Metadata = {
  title: "Skill Bundles",
  description: "Curated collections of Claude skills for specific use cases.",
};

export default async function BundlesPage() {
  const result = await listSkills({ skillType: "skill-pack", sort: "popular", limit: 48 }).catch(() => ({
    skills: [],
    total: 0,
  }));

  return (
    <div className="container mx-auto max-w-screen-xl px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">Skill Bundles</h1>
      <p className="text-muted-foreground mb-8">Curated collections of skills for common workflows.</p>

      {result.skills.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {result.skills.map(({ skill, author }) => (
            <SkillCard key={skill.id} skill={skill} author={author} />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center text-muted-foreground">
          <p>No bundles published yet.</p>
        </div>
      )}
    </div>
  );
}
