import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBundleWithSkills } from "@/lib/skills/skills.service";
import { SkillCard } from "@/components/skills/skill-card";
import { InstallCommand } from "@/components/shared/copy-button";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { Badge } from "@/components/ui/badge";
import { Package } from "lucide-react";

interface BundleDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: BundleDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getBundleWithSkills(slug).catch(() => null);
  if (!data) return { title: "Bundle Not Found" };
  return {
    title: data.bundle.skill.displayName,
    description: data.bundle.skill.description,
  };
}

export default async function BundleDetailPage({ params }: BundleDetailPageProps) {
  const { slug } = await params;
  const data = await getBundleWithSkills(slug).catch(() => null);
  if (!data) notFound();

  const { bundle, members } = data;

  return (
    <div className="container mx-auto max-w-screen-xl px-4 py-8">
      <div className="max-w-3xl mx-auto">
        {/* Bundle header */}
        <div className="flex items-start gap-3 mb-6">
          <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center shrink-0">
            <Package className="h-7 w-7 text-muted-foreground" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold">{bundle.skill.displayName}</h1>
              <Badge variant="secondary">Bundle</Badge>
              <Badge variant="outline">{bundle.skill.version}</Badge>
            </div>
            <p className="text-muted-foreground">{bundle.skill.description}</p>
          </div>
        </div>

        <InstallCommand skillName={bundle.skill.name} />

        {/* Included skills */}
        <div className="mt-8">
          <h2 className="text-lg font-semibold mb-4">
            Included Skills ({members.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {members.map(({ skill, author }) => (
              <SkillCard key={skill.id} skill={skill} author={author} />
            ))}
          </div>
        </div>

        {/* README */}
        {bundle.skill.readmeMd && (
          <div className="mt-8">
            <MarkdownRenderer content={bundle.skill.readmeMd} />
          </div>
        )}
      </div>
    </div>
  );
}
