import { NextRequest, NextResponse } from "next/server";
import { getSkillBySlug, incrementDownload } from "@/lib/skills/skills.service";

interface Params {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: NextRequest, { params }: Params) {
  const { slug } = await params;

  try {
    const data = await getSkillBySlug(slug);
    if (!data) {
      return NextResponse.json({ error: "Skill not found" }, { status: 404 });
    }

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    console.error(`GET /api/skills/${slug} error:`, error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Called when user copies install command or the CLI installs the skill
export async function POST(request: NextRequest, { params }: Params) {
  const { slug } = await params;

  try {
    const data = await getSkillBySlug(slug);
    if (!data) {
      return NextResponse.json({ error: "Skill not found" }, { status: 404 });
    }

    await incrementDownload(data.skill.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(`POST /api/skills/${slug} error:`, error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
