"use server";

import { auth } from "@/lib/auth/auth";
import { upsertSkill, deleteSkill } from "./skills.service";
import { submitSkillSchema } from "./skills.schema";
import slugify from "slugify";
import { revalidatePath } from "next/cache";

export async function submitSkillAction(formData: unknown) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Authentication required" };
  }

  const parsed = submitSkillSchema.safeParse(formData);
  if (!parsed.success) {
    return { error: parsed.error.flatten() };
  }

  const { manifest, readmeMd, skillMd } = parsed.data;
  const slug = slugify(manifest.name, { lower: true, strict: true });

  try {
    const result = await upsertSkill({
      id: manifest.name,
      slug,
      name: manifest.name,
      displayName: manifest.displayName,
      version: manifest.version,
      description: manifest.description,
      skillType: manifest.skillType,
      authorId: session.user.id,
      category: manifest.category,
      tags: manifest.tags,
      license: manifest.license,
      repositoryUrl: manifest.repository ?? null,
      entryPoint: manifest.entryPoint ?? "skill.md",
      manifest: manifest as Record<string, unknown>,
      readmeMd: readmeMd ?? null,
      skillMd,
    });

    revalidatePath("/skills");
    revalidatePath(`/skills/${slug}`);
    return { success: true, slug };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to submit skill";
    return { error: message };
  }
}

export async function deleteSkillAction(skillId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Authentication required" };
  }

  await deleteSkill(skillId, session.user.id);
  revalidatePath("/skills");
  revalidatePath("/dashboard");
  return { success: true };
}
