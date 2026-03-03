import { ImageResponse } from "@vercel/og";
import { NextRequest } from "next/server";
import { getSkillBySlug } from "@/lib/skills/skills.service";

export const runtime = "edge";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const skillSlug = searchParams.get("skill");

  let title = "FoundryStash";
  let description = "Discover community-built Claude AI skills";
  let category = "";
  let author = "";

  if (skillSlug) {
    try {
      const data = await getSkillBySlug(skillSlug);
      if (data) {
        title = data.skill.displayName;
        description = data.skill.description;
        category = data.skill.category;
        author = data.author?.username ?? data.author?.name ?? "";
      }
    } catch {
      // Use defaults
    }
  }

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          backgroundColor: "#09090b",
          padding: "60px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "40px" }}>
          <span style={{ fontSize: 32, color: "#ffffff" }}>⚡</span>
          <span style={{ fontSize: 22, fontWeight: 700, color: "#a1a1aa" }}>FoundryStash</span>
        </div>

        {/* Title */}
        <div
          style={{
            fontSize: 56,
            fontWeight: 800,
            color: "#fafafa",
            lineHeight: 1.1,
            maxWidth: "900px",
            marginBottom: "20px",
          }}
        >
          {title}
        </div>

        {/* Description */}
        <div
          style={{
            fontSize: 24,
            color: "#a1a1aa",
            maxWidth: "800px",
            lineHeight: 1.4,
            marginBottom: "40px",
          }}
        >
          {description.length > 120 ? description.slice(0, 120) + "…" : description}
        </div>

        {/* Meta row */}
        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          {category && (
            <span
              style={{
                background: "#27272a",
                color: "#e4e4e7",
                borderRadius: "6px",
                padding: "4px 12px",
                fontSize: 18,
              }}
            >
              {category}
            </span>
          )}
          {author && (
            <span style={{ color: "#71717a", fontSize: 18 }}>
              by @{author}
            </span>
          )}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
