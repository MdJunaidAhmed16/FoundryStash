export const revalidate = 300; // ISR: revalidate every 5 minutes

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  getSkillBySlug,
  getSkillVersions,
  getSkillReviews,
  getRelatedSkills,
  getAllPublishedSkillIds,
} from "@/lib/skills/skills.service";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { InstallCommand } from "@/components/shared/copy-button";
import { SkillTags } from "@/components/skills/skill-tags";
import { StarRating } from "@/components/shared/star-rating";
import { SkillCard } from "@/components/skills/skill-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { getCategoryLabel } from "@/config/categories";
import { formatDate, formatRelativeTime, formatCompact } from "@/lib/utils/format";
import { Download, Star, Calendar, GitBranch, Package, ExternalLink } from "lucide-react";
import { siteConfig } from "@/config/site";

interface SkillDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const ids = await getAllPublishedSkillIds().catch(() => []);
  return ids.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: SkillDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getSkillBySlug(slug).catch(() => null);
  if (!data) return { title: "Skill Not Found" };

  const { skill, author } = data;
  return {
    title: skill.displayName,
    description: skill.description,
    openGraph: {
      title: `${skill.displayName} | ${siteConfig.shortName}`,
      description: skill.description,
      url: `${siteConfig.url}/skills/${slug}`,
      images: [
        {
          url: `${siteConfig.url}/api/og?skill=${slug}`,
          width: 1200,
          height: 630,
        },
      ],
    },
  };
}

export default async function SkillDetailPage({ params }: SkillDetailPageProps) {
  const { slug } = await params;

  const [data, related] = await Promise.all([
    getSkillBySlug(slug).catch(() => null),
    getRelatedSkills(slug, 4).catch(() => []),
  ]);

  if (!data) notFound();

  const { skill, author } = data;
  const [versions, reviews] = await Promise.all([
    getSkillVersions(skill.id).catch(() => []),
    getSkillReviews(slug).catch(() => []),
  ]);

  const ratingValue = skill.ratingAvg ? parseFloat(String(skill.ratingAvg)) : 0;
  const manifest = skill.manifest as Record<string, unknown>;
  const manifestEngines = manifest?.engines as Record<string, unknown> | undefined;
  const manifestToolReqs = manifest?.toolRequirements as Record<string, string[]> | undefined;

  return (
    <div className="container mx-auto max-w-screen-xl px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
        {/* Main content */}
        <div className="min-w-0 space-y-8">
          {/* Header */}
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center overflow-hidden shrink-0">
              {skill.iconUrl ? (
                <Image
                  src={skill.iconUrl}
                  alt={`${skill.displayName} icon`}
                  width={64}
                  height={64}
                  className="rounded-xl object-cover"
                />
              ) : (
                <span className="text-3xl">⚡</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold">{skill.displayName}</h1>
                <Badge variant="secondary">{skill.version}</Badge>
                <Badge variant="outline">{skill.skillType}</Badge>
              </div>
              <p className="text-muted-foreground text-sm mb-2">{skill.description}</p>
              {author && (
                <Link href={`/authors/${author.username ?? author.id}`} className="flex items-center gap-2 text-sm hover:text-foreground text-muted-foreground w-fit">
                  <Avatar className="h-5 w-5">
                    <AvatarImage src={author.image ?? undefined} />
                    <AvatarFallback>{author.name?.[0] ?? "?"}</AvatarFallback>
                  </Avatar>
                  {author.username ?? author.name}
                </Link>
              )}
            </div>
          </div>

          {/* Stats row */}
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <StarRating value={ratingValue} readonly size="sm" />
              <span>{ratingValue.toFixed(1)}</span>
              <span>({skill.ratingCount} ratings)</span>
            </div>
            <div className="flex items-center gap-1">
              <Download className="h-4 w-4" />
              <span>{formatCompact(skill.downloadCount)} installs</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <span>Updated {skill.updatedAt ? formatRelativeTime(skill.updatedAt) : "—"}</span>
            </div>
          </div>

          {/* Install command */}
          <div>
            <p className="text-sm font-medium mb-2">Install</p>
            <InstallCommand skillName={skill.name} />
          </div>

          <Separator />

          {/* Tabs */}
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
              <TabsTrigger value="versions">Versions ({versions.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-6">
              {skill.readmeMd ? (
                <MarkdownRenderer content={skill.readmeMd} />
              ) : skill.description ? (
                <p className="text-muted-foreground">{skill.description}</p>
              ) : (
                <p className="text-muted-foreground italic">No documentation provided.</p>
              )}
            </TabsContent>

            <TabsContent value="reviews" className="mt-6 space-y-4">
              {reviews.length > 0 ? (
                reviews.map(({ review, user }) => (
                  <div key={review.id} className="border border-border rounded-lg p-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={user.image ?? undefined} />
                        <AvatarFallback>{user.name?.[0] ?? "?"}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">{user.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {review.createdAt ? formatDate(review.createdAt) : ""}
                      </span>
                    </div>
                    {review.title && <p className="font-medium text-sm">{review.title}</p>}
                    <p className="text-sm text-muted-foreground">{review.body}</p>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">No reviews yet. Be the first!</p>
              )}
            </TabsContent>

            <TabsContent value="versions" className="mt-6 space-y-3">
              {versions.length > 0 ? (
                versions.map((v) => (
                  <div key={v.id} className="flex items-center justify-between border border-border rounded-lg px-4 py-3">
                    <div>
                      <span className="font-mono font-medium text-sm">{v.version}</span>
                      {v.changelog && <p className="text-xs text-muted-foreground mt-0.5">{v.changelog}</p>}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {v.createdAt ? formatDate(v.createdAt) : ""}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">Version history not available.</p>
              )}
            </TabsContent>
          </Tabs>

          {/* Related Skills */}
          {related.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-4">Related Skills</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {related.map(({ skill: relSkill, author: relAuthor }) => (
                  <SkillCard key={relSkill.id} skill={relSkill} author={relAuthor} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <div className="rounded-lg border border-border p-4 space-y-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Category</p>
              <Link href={`/categories/${skill.category}`} className="text-sm hover:text-primary">
                {getCategoryLabel(skill.category)}
              </Link>
            </div>
            <Separator />
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Tags</p>
              <SkillTags tags={skill.tags ?? []} />
            </div>
            <Separator />
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">License</p>
              <p className="text-sm">{skill.license ?? "Not specified"}</p>
            </div>
            {skill.repositoryUrl && (
              <>
                <Separator />
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Repository</p>
                  <a
                    href={skill.repositoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline flex items-center gap-1"
                  >
                    <GitBranch className="h-3 w-3" />
                    View Source
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </>
            )}
            <Separator />
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Published</p>
              <p className="text-sm">{skill.createdAt ? formatDate(skill.createdAt) : "—"}</p>
            </div>
            {manifestEngines && (
              <>
                <Separator />
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Compatible with</p>
                  <p className="text-sm font-mono">Claude {String(manifestEngines.claude ?? "*")}</p>
                </div>
              </>
            )}
          </div>

          {/* Tool requirements */}
          {manifestToolReqs && (
            <div className="rounded-lg border border-border p-4 space-y-3">
              <p className="text-sm font-semibold flex items-center gap-1.5">
                <Package className="h-4 w-4" /> Tool Requirements
              </p>
              {manifestToolReqs.required?.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Required</p>
                  <div className="flex flex-wrap gap-1">
                    {manifestToolReqs.required.map((t: string) => (
                      <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {manifestToolReqs.optional?.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Optional</p>
                  <div className="flex flex-wrap gap-1">
                    {manifestToolReqs.optional.map((t: string) => (
                      <Badge key={t} variant="outline" className="text-xs">{t}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
