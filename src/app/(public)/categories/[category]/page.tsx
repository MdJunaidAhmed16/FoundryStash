import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES, getCategoryBySlug } from "@/config/categories";
import { listSkills } from "@/lib/skills/skills.service";
import { SkillCard } from "@/components/skills/skill-card";

export const revalidate = 300; // ISR: revalidate every 5 minutes

interface CategoryPageProps {
  params: Promise<{ category: string }>;
}

export async function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ category: cat.slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const cat = getCategoryBySlug(category);
  if (!cat) return { title: "Not Found" };
  return {
    title: cat.label,
    description: `Browse Claude skills in the ${cat.label} category. ${cat.description}`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  const cat = getCategoryBySlug(category);
  if (!cat) notFound();

  const result = await listSkills({ category, sort: "popular", limit: 48 }).catch(() => ({
    skills: [],
    total: 0,
  }));

  return (
    <div className="container mx-auto max-w-screen-xl px-4 py-8">
      <h1 className="text-2xl font-bold mb-1">{cat.label}</h1>
      <p className="text-muted-foreground mb-2">{cat.description}</p>
      <p className="text-sm text-muted-foreground mb-8">{result.total} skills</p>

      {result.skills.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {result.skills.map(({ skill, author }) => (
            <SkillCard key={skill.id} skill={skill} author={author} />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center text-muted-foreground">
          <p>No skills in this category yet.</p>
        </div>
      )}
    </div>
  );
}
