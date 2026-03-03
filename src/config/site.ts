export const siteConfig = {
  name: "FoundryStash",
  shortName: "FoundryStash",
  description:
    "Discover, share, and install community-built skills for Claude. The open registry for AI workflows, prompt templates, and agent patterns.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "https://foundrystash.dev",
  ogImage: "/images/og-image.png",
  links: {
    github: "https://github.com/your-org/FoundryStash",
    twitter: "https://twitter.com/foundrystash",
  },
  keywords: [
    "Claude",
    "AI skills",
    "prompt templates",
    "agent workflows",
    "Anthropic",
    "tool chains",
    "AI registry",
  ],
};

export type SiteConfig = typeof siteConfig;
