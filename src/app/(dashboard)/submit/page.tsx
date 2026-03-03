"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { submitSkillAction } from "@/lib/skills/skills.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORIES } from "@/config/categories";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const SKILL_TYPES = [
  "prompt-template",
  "tool-chain",
  "system-prompt",
  "knowledge-base",
  "agent-workflow",
  "formatter",
] as const;

const formSchema = z.object({
  name: z.string().regex(/^[a-z0-9-]+$/, "Kebab-case only (lowercase, hyphens)").min(2).max(64),
  displayName: z.string().min(2).max(80),
  version: z.string().regex(/^\d+\.\d+\.\d+$/, "e.g. 1.0.0"),
  description: z.string().min(20).max(280),
  skillType: z.enum(SKILL_TYPES),
  authorName: z.string().min(1),
  authorHandle: z.string().regex(/^[a-zA-Z0-9-]+$/),
  license: z.string(),
  repository: z.string().url().optional().or(z.literal("")),
  category: z.string().min(1),
  tags: z.string().optional(), // comma-separated
  skillMd: z.string().min(1, "Skill content is required"),
  readmeMd: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function SubmitSkillPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { version: "1.0.0", license: "MIT" },
  });

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      const manifest = {
        name: values.name,
        displayName: values.displayName,
        version: values.version,
        description: values.description,
        skillType: values.skillType,
        author: {
          name: values.authorName,
          handle: values.authorHandle,
        },
        license: values.license,
        repository: values.repository || undefined,
        category: values.category,
        tags: values.tags
          ? values.tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean)
          : [],
        entryPoint: "skill.md",
      };

      const result = await submitSkillAction({
        manifest,
        readmeMd: values.readmeMd,
        skillMd: values.skillMd,
      });

      if ("error" in result && result.error) {
        toast.error(typeof result.error === "string" ? result.error : "Validation failed");
      } else if ("slug" in result) {
        toast.success("Skill submitted successfully!");
        router.push(`/skills/${result.slug}`);
      }
    } catch (e) {
      toast.error("Failed to submit skill. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-2">Submit a Skill</h1>
      <p className="text-muted-foreground mb-8">Share your Claude skill with the community.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Skill ID (kebab-case)</Label>
            <Input id="name" placeholder="my-research-skill" {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="displayName">Display Name</Label>
            <Input id="displayName" placeholder="My Research Skill" {...register("displayName")} />
            {errors.displayName && <p className="text-xs text-destructive">{errors.displayName.message}</p>}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description">Description (20–280 chars)</Label>
          <Textarea
            id="description"
            placeholder="What does this skill do? Who is it for?"
            rows={2}
            {...register("description")}
          />
          {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Skill Type</Label>
            <Select onValueChange={(v) => setValue("skillType", v as FormValues["skillType"])}>
              <SelectTrigger>
                <SelectValue placeholder="Select type..." />
              </SelectTrigger>
              <SelectContent>
                {SKILL_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.skillType && <p className="text-xs text-destructive">{errors.skillType.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Category</Label>
            <Select onValueChange={(v) => setValue("category", v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select category..." />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat.slug} value={cat.slug}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && <p className="text-xs text-destructive">{errors.category.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="authorName">Author Name</Label>
            <Input id="authorName" placeholder="Jane Developer" {...register("authorName")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="authorHandle">GitHub Handle</Label>
            <Input id="authorHandle" placeholder="janedev" {...register("authorHandle")} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="version">Version</Label>
            <Input id="version" placeholder="1.0.0" {...register("version")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="license">License</Label>
            <Input id="license" placeholder="MIT" {...register("license")} />
          </div>
          <div className="space-y-1.5 col-span-1">
            <Label htmlFor="tags">Tags (comma-separated)</Label>
            <Input id="tags" placeholder="research, web" {...register("tags")} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="repository">Repository URL (optional)</Label>
          <Input id="repository" placeholder="https://github.com/..." {...register("repository")} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="skillMd">
            Skill Content (skill.md) <span className="text-destructive">*</span>
          </Label>
          <p className="text-xs text-muted-foreground">
            The actual skill prompt/workflow that Claude will execute.
          </p>
          <Textarea
            id="skillMd"
            rows={10}
            placeholder="# Skill instructions&#10;&#10;You are..."
            className="font-mono text-sm"
            {...register("skillMd")}
          />
          {errors.skillMd && <p className="text-xs text-destructive">{errors.skillMd.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="readmeMd">README (optional, Markdown)</Label>
          <Textarea
            id="readmeMd"
            rows={6}
            placeholder="# My Skill&#10;&#10;## Usage&#10;..."
            className="font-mono text-sm"
            {...register("readmeMd")}
          />
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            "Submit Skill"
          )}
        </Button>
      </form>
    </div>
  );
}
