import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getSkillsByAuthor } from "@/lib/skills/skills.service";
import { SkillCard } from "@/components/skills/skill-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Github } from "lucide-react";

interface AuthorPageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: AuthorPageProps): Promise<Metadata> {
  const { username } = await params;
  const user = await db.select().from(users).where(eq(users.username, username)).limit(1).catch(() => []);
  if (!user[0]) return { title: "Author Not Found" };
  return {
    title: `${user[0].name ?? username}`,
    description: `Skills by ${user[0].name ?? username} on FoundryStash.`,
  };
}

export default async function AuthorPage({ params }: AuthorPageProps) {
  const { username } = await params;

  const user = await db.select().from(users).where(eq(users.username, username)).limit(1).catch(() => []);
  if (!user[0]) notFound();

  const skills = await getSkillsByAuthor(username).catch(() => []);

  return (
    <div className="container mx-auto max-w-screen-xl px-4 py-8">
      {/* Author header */}
      <div className="flex items-start gap-4 mb-8">
        <Avatar className="h-16 w-16">
          <AvatarImage src={user[0].image ?? undefined} />
          <AvatarFallback className="text-xl">{user[0].name?.[0] ?? "?"}</AvatarFallback>
        </Avatar>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold">{user[0].name}</h1>
            {user[0].isTrustedContributor && (
              <Badge variant="secondary">Trusted Contributor</Badge>
            )}
          </div>
          {user[0].username && (
            <a
              href={`https://github.com/${user[0].username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              <Github className="h-4 w-4" />
              @{user[0].username}
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
          {user[0].bio && <p className="mt-2 text-sm text-muted-foreground">{user[0].bio}</p>}
        </div>
      </div>

      {/* Skills */}
      <div>
        <h2 className="text-lg font-semibold mb-4">
          Skills ({skills.length})
        </h2>
        {skills.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {skills.map(({ skill, author }) => (
              <SkillCard key={skill.id} skill={skill} author={author} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No published skills yet.</p>
        )}
      </div>
    </div>
  );
}
