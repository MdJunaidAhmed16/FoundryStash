import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { getSkillBySlug } from "@/lib/skills/skills.service";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

interface EditSkillPageProps {
  params: Promise<{ slug: string }>;
}

export default async function EditSkillPage({ params }: EditSkillPageProps) {
  const session = await auth();
  if (!session) redirect("/auth/signin");

  const { slug } = await params;
  const data = await getSkillBySlug(slug).catch(() => null);

  if (!data) notFound();
  if (data.skill.authorId !== session.user.id) {
    redirect("/dashboard");
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-2 mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Link>
        </Button>
      </div>
      <h1 className="text-2xl font-bold mb-2">Edit {data.skill.displayName}</h1>
      <p className="text-muted-foreground mb-6">
        Version {data.skill.version} &middot; Last updated{" "}
        {data.skill.updatedAt?.toLocaleDateString()}
      </p>

      {/* TODO: Full edit form — identical to submit form pre-filled with existing values */}
      <div className="rounded-lg border border-border p-6 text-sm text-muted-foreground">
        <p>Edit form coming soon. For now, re-submit the skill via the{" "}
          <Link href="/submit" className="text-primary hover:underline">submit page</Link>
          {" "}with the same skill ID to update it.
        </p>
        <p className="mt-2">
          Or open a PR updating{" "}
          <code className="bg-muted px-1 rounded">skills/.../skill.json</code>
          {" "}in the repository — CI will auto-publish on merge.
        </p>
      </div>
    </div>
  );
}
