export const dynamic = "force-dynamic"; // Search params require dynamic rendering

import { Suspense } from "react";
import type { Metadata } from "next";
import { listSkills } from "@/lib/skills/skills.service";
import { SkillCard } from "@/components/skills/skill-card";
import { CATEGORIES } from "@/config/categories";
import { Button } from "@/components/ui/button";
import { SortSelect } from "@/components/skills/sort-select";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import type { SortOption, SkillType } from "@/types/skill";

export const metadata: Metadata = {
  title: "Browse Skills",
  description: "Discover community-built Claude AI skills, prompt templates, and agent workflows.",
};

interface BrowsePageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    type?: string;
    sort?: string;
    page?: string;
    tags?: string;
  }>;
}

const SKILL_TYPES: { value: SkillType; label: string }[] = [
  { value: "prompt-template", label: "Prompt Template" },
  { value: "tool-chain", label: "Tool Chain" },
  { value: "system-prompt", label: "System Prompt" },
  { value: "knowledge-base", label: "Knowledge Base" },
  { value: "skill-pack", label: "Skill Pack" },
  { value: "agent-workflow", label: "Agent Workflow" },
  { value: "formatter", label: "Formatter" },
];


export default async function SkillsBrowsePage({ searchParams }: BrowsePageProps) {
  const params = await searchParams;
  const {
    q,
    category,
    type,
    sort = "popular",
    page = "1",
    tags,
  } = params;

  const result = await listSkills({
    q: q || undefined,
    category: category || undefined,
    skillType: type as SkillType | undefined,
    sort: sort as SortOption,
    page: parseInt(page),
    tags: tags ? tags.split(",") : undefined,
  }).catch(() => ({ skills: [], total: 0, page: 1, limit: 24, totalPages: 0 }));

  const currentPage = parseInt(page);
  const hasActiveFilter = !!(q || category || type || tags);

  function buildUrl(updates: Record<string, string | undefined>) {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (category) p.set("category", category);
    if (type) p.set("type", type);
    if (sort !== "popular") p.set("sort", sort);
    if (tags) p.set("tags", tags);
    Object.entries(updates).forEach(([k, v]) => {
      if (v === undefined) p.delete(k);
      else p.set(k, v);
    });
    const str = p.toString();
    return `/skills${str ? `?${str}` : ""}`;
  }

  return (
    <div className="container mx-auto max-w-screen-xl px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-56 shrink-0 space-y-6">
          <div>
            <h3 className="text-sm font-semibold mb-3">Category</h3>
            <div className="space-y-1">
              <Link href={buildUrl({ category: undefined, page: undefined })}>
                <div className={`flex items-center justify-between rounded-md px-2 py-1.5 text-sm cursor-pointer hover:bg-accent ${!category ? "bg-accent font-medium" : "text-muted-foreground"}`}>
                  All
                </div>
              </Link>
              {CATEGORIES.map((cat) => (
                <Link key={cat.slug} href={buildUrl({ category: cat.slug, page: undefined })}>
                  <div className={`flex items-center justify-between rounded-md px-2 py-1.5 text-sm cursor-pointer hover:bg-accent ${category === cat.slug ? "bg-accent font-medium" : "text-muted-foreground"}`}>
                    {cat.label}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Skill Type</h3>
            <div className="space-y-1">
              <Link href={buildUrl({ type: undefined, page: undefined })}>
                <div className={`rounded-md px-2 py-1.5 text-sm cursor-pointer hover:bg-accent ${!type ? "bg-accent font-medium" : "text-muted-foreground"}`}>
                  All Types
                </div>
              </Link>
              {SKILL_TYPES.map((t) => (
                <Link key={t.value} href={buildUrl({ type: t.value, page: undefined })}>
                  <div className={`rounded-md px-2 py-1.5 text-sm cursor-pointer hover:bg-accent ${type === t.value ? "bg-accent font-medium" : "text-muted-foreground"}`}>
                    {t.label}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Top bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-6">
            <div>
              <h1 className="text-xl font-bold">
                {category ? CATEGORIES.find((c) => c.slug === category)?.label : "All Skills"}
                {q && <span className="text-muted-foreground font-normal text-base ml-2">for &ldquo;{q}&rdquo;</span>}
              </h1>
              <p className="text-sm text-muted-foreground">{result.total.toLocaleString()} skills</p>
            </div>
            <div className="flex gap-2 items-center">
              {/* Search input for URL-based search */}
              <form action="/skills" method="GET" className="relative">
                {category && <input type="hidden" name="category" value={category} />}
                {type && <input type="hidden" name="type" value={type} />}
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  name="q"
                  defaultValue={q}
                  placeholder="Search..."
                  className="pl-8 h-9 w-40"
                />
              </form>
              <SortSelect currentSort={sort} />
            </div>
          </div>

          {/* Active filters */}
          {hasActiveFilter && (
            <div className="flex flex-wrap gap-2 mb-4">
              {q && (
                <Badge variant="secondary" className="gap-1">
                  Search: {q}
                  <Link href={buildUrl({ q: undefined, page: undefined })} className="ml-1 hover:text-destructive">×</Link>
                </Badge>
              )}
              {category && (
                <Badge variant="secondary" className="gap-1">
                  {CATEGORIES.find((c) => c.slug === category)?.label}
                  <Link href={buildUrl({ category: undefined, page: undefined })} className="ml-1 hover:text-destructive">×</Link>
                </Badge>
              )}
              {type && (
                <Badge variant="secondary" className="gap-1">
                  {SKILL_TYPES.find((t) => t.value === type)?.label}
                  <Link href={buildUrl({ type: undefined, page: undefined })} className="ml-1 hover:text-destructive">×</Link>
                </Badge>
              )}
              <Link href="/skills" className="text-xs text-muted-foreground hover:text-foreground">
                Clear all
              </Link>
            </div>
          )}

          {/* Skill grid */}
          {result.skills.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {result.skills.map(({ skill, author }) => (
                <SkillCard key={skill.id} skill={skill} author={author} />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center">
              <div className="text-4xl mb-3">🔍</div>
              <p className="text-muted-foreground">
                {hasActiveFilter ? "No skills match your filters." : "No skills published yet."}
              </p>
              {hasActiveFilter && (
                <Button variant="outline" size="sm" className="mt-3" asChild>
                  <Link href="/skills">Clear filters</Link>
                </Button>
              )}
            </div>
          )}

          {/* Pagination */}
          {result.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {currentPage > 1 && (
                <Button variant="outline" size="sm" asChild>
                  <Link href={buildUrl({ page: String(currentPage - 1) })}>Previous</Link>
                </Button>
              )}
              <span className="flex items-center text-sm text-muted-foreground">
                Page {currentPage} of {result.totalPages}
              </span>
              {currentPage < result.totalPages && (
                <Button variant="outline" size="sm" asChild>
                  <Link href={buildUrl({ page: String(currentPage + 1) })}>Next</Link>
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
