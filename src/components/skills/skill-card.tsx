import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { StarRating } from "@/components/shared/star-rating";
import { Download, User } from "lucide-react";
import { formatCompact } from "@/lib/utils/format";
import type { SkillWithAuthor } from "@/types/skill";

interface SkillCardProps {
  skill: SkillWithAuthor["skill"];
  author: SkillWithAuthor["author"];
}

export function SkillCard({ skill, author }: SkillCardProps) {
  const ratingValue = skill.ratingAvg ? parseFloat(skill.ratingAvg) : 0;

  return (
    <Link href={`/skills/${skill.slug}`} className="group block">
      <Card className="h-full transition-shadow hover:shadow-md hover:border-primary/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            {/* Icon */}
            <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-muted flex items-center justify-center overflow-hidden">
              {skill.iconUrl ? (
                <Image
                  src={skill.iconUrl}
                  alt={`${skill.displayName} icon`}
                  width={48}
                  height={48}
                  className="rounded-lg object-cover"
                />
              ) : (
                <span className="text-2xl">⚡</span>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm leading-tight truncate group-hover:text-primary transition-colors">
                {skill.displayName}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                <User className="h-3 w-3" />
                {author?.username ?? author?.name ?? "Unknown"}
              </p>
            </div>
          </div>

          {/* Description */}
          <p className="mt-3 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {skill.description}
          </p>

          {/* Tags */}
          {skill.tags && skill.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {skill.tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs px-1.5 py-0">
                  {tag}
                </Badge>
              ))}
              {skill.tags.length > 3 && (
                <Badge variant="outline" className="text-xs px-1.5 py-0">
                  +{skill.tags.length - 3}
                </Badge>
              )}
            </div>
          )}

          {/* Stats */}
          <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <StarRating value={ratingValue} size="xs" readonly />
              {skill.ratingCount > 0 && (
                <span>({skill.ratingCount})</span>
              )}
            </div>
            <div className="flex items-center gap-1">
              <Download className="h-3 w-3" />
              <span>{formatCompact(skill.downloadCount)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
