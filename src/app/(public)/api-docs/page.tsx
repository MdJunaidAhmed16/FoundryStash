import type { Metadata } from "next";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";

export const metadata: Metadata = {
  title: "API Documentation",
  description: "Public REST API for the FoundryStash. Use it to build CLI tools and integrations.",
};

const API_DOCS = `
# API Documentation

The FoundryStash provides a public REST API for third-party integrations and CLI tools.

## Base URL

\`\`\`
https://foundrystash.dev/api
\`\`\`

All responses are JSON. Read-only endpoints are publicly accessible with no authentication.
Write endpoints (ratings, reviews) require a session cookie from GitHub OAuth sign-in.

---

## Endpoints

### List Skills

\`GET /api/skills\`

Returns a paginated list of published skills.

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| \`q\` | string | — | Full-text search query |
| \`category\` | string | — | Filter by category slug |
| \`type\` | string | — | Filter by skill type |
| \`sort\` | string | \`popular\` | Sort order: \`popular\`, \`recent\`, \`rating\`, \`trending\`, \`relevance\` |
| \`page\` | integer | \`1\` | Page number |
| \`limit\` | integer | \`24\` | Results per page (max 100) |
| \`tags\` | string | — | Comma-separated tags filter |

**Example:**

\`\`\`bash
curl "https://foundrystash.dev/api/skills?q=research&sort=popular&limit=10"
\`\`\`

**Response:**

\`\`\`json
{
  "skills": [
    {
      "skill": {
        "id": "web-research-assistant",
        "slug": "web-research-assistant",
        "displayName": "Web Research Assistant",
        "description": "...",
        "category": "research-analysis",
        "tags": ["research", "web-search"],
        "downloadCount": 1247,
        "ratingAvg": "4.80",
        "ratingCount": 23
      },
      "author": {
        "id": "...",
        "name": "Jane Developer",
        "username": "janedev",
        "image": "https://avatars.githubusercontent.com/..."
      }
    }
  ],
  "total": 42,
  "page": 1,
  "limit": 10,
  "totalPages": 5
}
\`\`\`

---

### Get Skill

\`GET /api/skills/:slug\`

Returns a single skill by slug.

**Example:**

\`\`\`bash
curl "https://foundrystash.dev/api/skills/web-research-assistant"
\`\`\`

---

### Track Install (Download)

\`POST /api/skills/:slug\`

Increments the download counter. Call after installing a skill.

\`\`\`bash
curl -X POST "https://foundrystash.dev/api/skills/web-research-assistant"
\`\`\`

---

### Rate a Skill

\`POST /api/skills/:slug/rate\` *(Authentication required)*

\`\`\`bash
curl -X POST "https://foundrystash.dev/api/skills/web-research-assistant/rate" \\
  -H "Content-Type: application/json" \\
  -d '{"rating": 5}'
\`\`\`

---

### Submit a Review

\`POST /api/skills/:slug/review\` *(Authentication required)*

\`\`\`bash
curl -X POST "https://foundrystash.dev/api/skills/web-research-assistant/review" \\
  -H "Content-Type: application/json" \\
  -d '{"title": "Great skill!", "body": "Saved me hours of research time..."}'
\`\`\`

---

## CLI Tool

Install skills from the command line using the official CLI:

\`\`\`bash
npm install -g foundrystash
\`\`\`

\`\`\`bash
foundrystash install web-research-assistant
foundrystash search "code review"
foundrystash list
foundrystash info web-research-assistant
\`\`\`

---

## Rate Limits

The API is currently unmetered for read requests. Write requests are limited to
60 per hour per IP. If you need higher limits, please open an issue on GitHub.
`;

export default function ApiDocsPage() {
  return (
    <div className="container mx-auto max-w-screen-lg px-4 py-8">
      <MarkdownRenderer content={API_DOCS} />
    </div>
  );
}
