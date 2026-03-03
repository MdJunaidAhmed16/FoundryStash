import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getSkillBySlug, upsertRating } from "@/lib/skills/skills.service";
import { z } from "zod";

const rateSchema = z.object({
  rating: z.number().int().min(1).max(5),
});

interface Params {
  params: Promise<{ slug: string }>;
}

export async function POST(request: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { slug } = await params;

  const body = await request.json().catch(() => null);
  const parsed = rateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const skill = await getSkillBySlug(slug);
  if (!skill) {
    return NextResponse.json({ error: "Skill not found" }, { status: 404 });
  }

  await upsertRating(skill.skill.id, session.user.id, parsed.data.rating);

  return NextResponse.json({ success: true });
}
