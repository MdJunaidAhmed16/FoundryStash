import { NextRequest, NextResponse } from "next/server";
import { listSkills } from "@/lib/skills/skills.service";
import type { SortOption, SkillType } from "@/types/skill";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const q = searchParams.get("q") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const type = searchParams.get("type") as SkillType | undefined;
  const sort = (searchParams.get("sort") ?? "popular") as SortOption;
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") ?? "24")));
  const tags = searchParams.get("tags")?.split(",").filter(Boolean);

  try {
    const result = await listSkills({ q, category, skillType: type, sort, page, limit, tags });

    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    console.error("GET /api/skills error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
