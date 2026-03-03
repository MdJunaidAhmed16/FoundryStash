import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface SkillTagsProps {
  tags: string[];
  className?: string;
  linkable?: boolean;
  maxShow?: number;
}

export function SkillTags({ tags, className, linkable = true, maxShow }: SkillTagsProps) {
  const visibleTags = maxShow ? tags.slice(0, maxShow) : tags;
  const hiddenCount = maxShow && tags.length > maxShow ? tags.length - maxShow : 0;

  if (tags.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {visibleTags.map((tag) =>
        linkable ? (
          <Link key={tag} href={`/skills?tags=${encodeURIComponent(tag)}`}>
            <Badge
              variant="secondary"
              className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              {tag}
            </Badge>
          </Link>
        ) : (
          <Badge key={tag} variant="secondary">
            {tag}
          </Badge>
        )
      )}
      {hiddenCount > 0 && (
        <Badge variant="outline">+{hiddenCount}</Badge>
      )}
    </div>
  );
}
