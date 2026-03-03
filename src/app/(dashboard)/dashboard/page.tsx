import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { skills } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatCompact } from "@/lib/utils/format";
import { PlusCircle, Download, Star } from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  if (!session) return null;

  const mySkills = await db
    .select()
    .from(skills)
    .where(eq(skills.authorId, session.user.id))
    .orderBy(skills.createdAt);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Skills</h1>
        <Button asChild>
          <Link href="/submit">
            <PlusCircle className="mr-2 h-4 w-4" />
            Submit New Skill
          </Link>
        </Button>
      </div>

      {mySkills.length > 0 ? (
        <div className="space-y-3">
          {mySkills.map((skill) => (
            <div
              key={skill.id}
              className="flex items-center gap-4 rounded-lg border border-border p-4 hover:bg-muted/50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Link href={`/skills/${skill.slug}`} className="font-medium hover:text-primary text-sm">
                    {skill.displayName}
                  </Link>
                  <Badge variant="secondary" className="text-xs">{skill.version}</Badge>
                  <Badge
                    variant={skill.status === "published" ? "default" : "outline"}
                    className="text-xs"
                  >
                    {skill.status}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground truncate mt-0.5">{skill.description}</p>
              </div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground shrink-0">
                <div className="flex items-center gap-1">
                  <Download className="h-3 w-3" />
                  {formatCompact(skill.downloadCount)}
                </div>
                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3" />
                  {skill.ratingAvg ? parseFloat(String(skill.ratingAvg)).toFixed(1) : "—"}
                </div>
                <span>{skill.createdAt ? formatDate(skill.createdAt) : "—"}</span>
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/edit/${skill.slug}`}>Edit</Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border p-12 text-center">
          <div className="text-4xl mb-3">⚡</div>
          <h2 className="font-semibold mb-1">No skills yet</h2>
          <p className="text-sm text-muted-foreground mb-4">Share your first Claude skill with the community.</p>
          <Button asChild>
            <Link href="/submit">Submit Your First Skill</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
