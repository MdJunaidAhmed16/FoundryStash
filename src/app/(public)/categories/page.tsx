import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES } from "@/config/categories";
import { getCategoryStats } from "@/lib/skills/skills.service";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse Claude skills by category.",
};

export default async function CategoriesPage() {
  const stats = await getCategoryStats().catch(() => []);
  const statsMap = new Map(stats.map((s) => [s.category, s.count]));

  return (
    <div className="container mx-auto max-w-screen-xl px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">Browse Categories</h1>
      <p className="text-muted-foreground mb-8">Find skills organized by use case and domain.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CATEGORIES.map((cat) => {
          const count = Number(statsMap.get(cat.slug) ?? 0);
          return (
            <Link
              key={cat.slug}
              href={`/categories/${cat.slug}`}
              className="group rounded-lg border border-border p-5 hover:border-primary/40 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-semibold group-hover:text-primary transition-colors">{cat.label}</h2>
                  <p className="text-sm text-muted-foreground mt-1">{cat.description}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0 mt-0.5" />
              </div>
              <p className="text-xs text-muted-foreground mt-3">{count} skill{count !== 1 ? "s" : ""}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
