import { NextRequest, NextResponse } from "next/server";
import { updateAllQualityScores } from "@/lib/skills/quality-score";

// Protect with Vercel cron secret
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await updateAllQualityScores();
  return NextResponse.json({ success: true, ...result });
}
