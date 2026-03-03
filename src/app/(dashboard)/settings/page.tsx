import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export default async function SettingsPage() {
  const session = await auth();
  if (!session) return null;

  const user = await db
    .select()
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  const u = user[0];

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      <div className="rounded-lg border border-border p-6 space-y-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={u?.image ?? undefined} />
            <AvatarFallback className="text-xl">{u?.name?.[0] ?? "?"}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold">{u?.name}</p>
            {u?.username && <p className="text-sm text-muted-foreground">@{u.username}</p>}
            {u?.isTrustedContributor && (
              <Badge variant="secondary" className="mt-1">Trusted Contributor</Badge>
            )}
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between py-2 border-b border-border">
            <span className="text-muted-foreground">Email</span>
            <span>{u?.email ?? "—"}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-border">
            <span className="text-muted-foreground">GitHub</span>
            <span>{u?.username ? `@${u.username}` : "—"}</span>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Profile information is synced from your GitHub account.
        </p>
      </div>
    </div>
  );
}
