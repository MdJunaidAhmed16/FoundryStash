export interface Category {
  slug: string;
  label: string;
  description: string;
  icon: string; // Lucide icon name
}

export const CATEGORIES: Category[] = [
  {
    slug: "research-analysis",
    label: "Research & Analysis",
    description: "Web research, literature review, data synthesis",
    icon: "Search",
  },
  {
    slug: "writing-editing",
    label: "Writing & Editing",
    description: "Content creation, copywriting, proofreading",
    icon: "PenLine",
  },
  {
    slug: "code-development",
    label: "Code & Development",
    description: "Code generation, review, debugging, refactoring",
    icon: "Code2",
  },
  {
    slug: "data-analytics",
    label: "Data & Analytics",
    description: "Data analysis, visualization, statistical modeling",
    icon: "BarChart3",
  },
  {
    slug: "design-creative",
    label: "Design & Creative",
    description: "UI/UX design, creative writing, image prompts",
    icon: "Palette",
  },
  {
    slug: "business-finance",
    label: "Business & Finance",
    description: "Business strategy, financial analysis, reports",
    icon: "Briefcase",
  },
  {
    slug: "education-learning",
    label: "Education & Learning",
    description: "Tutoring, curriculum design, explanations",
    icon: "GraduationCap",
  },
  {
    slug: "productivity",
    label: "Productivity",
    description: "Task management, summarization, organization",
    icon: "Zap",
  },
  {
    slug: "communication",
    label: "Communication",
    description: "Email drafting, presentations, translations",
    icon: "MessageSquare",
  },
  {
    slug: "other",
    label: "Other",
    description: "Skills that don't fit other categories",
    icon: "Grid3x3",
  },
];

export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug);

export function getCategoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getCategoryLabel(slug: string): string {
  return getCategoryBySlug(slug)?.label ?? slug;
}
