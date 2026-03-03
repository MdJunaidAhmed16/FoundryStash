export const revalidate = 60; // ISR: revalidate every 60 seconds

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SkillCard } from "@/components/skills/skill-card";
import { CATEGORIES } from "@/config/categories";
import { getFeaturedSkills, getRecentSkills, getCategoryStats } from "@/lib/skills/skills.service";
import { SearchBar } from "@/components/skills/skill-search";
import { ArrowRight } from "lucide-react";

export default async function HomePage() {
  const [featured, recent, categoryStats] = await Promise.all([
    getFeaturedSkills(6).catch(() => []),
    getRecentSkills(8).catch(() => []),
    getCategoryStats().catch(() => []),
  ]);

  const statsMap = new Map(categoryStats.map((s) => [s.category, s.count]));

  return (
    <div className="flex flex-col gap-16 py-12">
      {/* Hero */}
      <section className="container mx-auto max-w-screen-xl px-4 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-4">
          Discover Claude Skills
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
          The open registry for community-built Claude AI skills — prompt templates,
          tool chains, agent workflows, and more.
        </p>
        <div className="max-w-lg mx-auto">
          <SearchBar />
        </div>
        <div className="mt-4 flex items-center justify-center gap-3">
          <Button asChild>
            <Link href="/skills">Browse All Skills</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/submit">Submit a Skill</Link>
          </Button>
        </div>
      </section>

      {/* Category pills */}
      <section className="container mx-auto max-w-screen-xl px-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Browse by Category</h2>
          <Link href="/categories" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
            All categories <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/categories/${cat.slug}`}
              className="flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              <span>{cat.icon === "Search" ? "🔍" : cat.icon === "PenLine" ? "✏️" : cat.icon === "Code2" ? "💻" : cat.icon === "BarChart3" ? "📊" : cat.icon === "Palette" ? "🎨" : cat.icon === "Briefcase" ? "💼" : cat.icon === "GraduationCap" ? "🎓" : cat.icon === "Zap" ? "⚡" : cat.icon === "MessageSquare" ? "💬" : "📦"}</span>
              <span>{cat.label}</span>
              {statsMap.get(cat.slug) && (
                <span className="text-xs text-muted-foreground/70">{statsMap.get(cat.slug)}</span>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Skills */}
      {featured.length > 0 && (
        <section className="container mx-auto max-w-screen-xl px-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Featured Skills</h2>
            <Link href="/skills?sort=popular" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featured.map(({ skill, author }) => (
              <SkillCard key={skill.id} skill={skill} author={author} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Added */}
      {recent.length > 0 && (
        <section className="container mx-auto max-w-screen-xl px-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Recently Added</h2>
            <Link href="/skills?sort=recent" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recent.map(({ skill, author }) => (
              <SkillCard key={skill.id} skill={skill} author={author} />
            ))}
          </div>
        </section>
      )}

      {/* Empty state when no skills yet */}
      {featured.length === 0 && recent.length === 0 && (
        <section className="container mx-auto max-w-screen-xl px-4 py-16 text-center">
          <div className="text-5xl mb-4">⚡</div>
          <h2 className="text-xl font-semibold mb-2">No skills yet</h2>
          <p className="text-muted-foreground mb-6">Be the first to submit a skill to the registry.</p>
          <Button asChild>
            <Link href="/submit">Submit the First Skill</Link>
          </Button>
        </section>
      )}
    </div>
  );
}
