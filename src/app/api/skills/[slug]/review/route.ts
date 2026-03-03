import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getSkillBySlug, upsertReview } from "@/lib/skills/skills.service";
import { z } from "zod";

const reviewSchema = z.object({
  title: z.string().max(120).optional(),
  body: z.string().min(20).max(2000),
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
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const skill = await getSkillBySlug(slug);
  if (!skill) {
    return NextResponse.json({ error: "Skill not found" }, { status: 404 });
  }

  const result = await upsertReview(skill.skill.id, session.user.id, parsed.data);

  return NextResponse.json({ success: true, review: result[0] });
}
