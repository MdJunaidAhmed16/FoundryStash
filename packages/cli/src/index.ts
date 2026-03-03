#!/usr/bin/env node
import { program } from "commander";
import chalk from "chalk";
import ora from "ora";
import { mkdirSync, existsSync, readdirSync } from "fs";
import { join } from "path";
import { homedir } from "os";

const REGISTRY_URL = process.env.SKILL_REGISTRY_URL ?? "https://foundrystash.dev";
const SKILLS_DIR = join(homedir(), ".claude", "skills");

program
  .name("foundrystash")
  .description("CLI for FoundryStash — the Claude skills registry")
  .version("0.1.0");

// ─── install ──────────────────────────────────────────────────────────────────
program
  .command("install <skill-name>")
  .alias("i")
  .description("Install a skill from the registry")
  .action(async (skillName: string) => {
    const spinner = ora(`Installing ${chalk.cyan(skillName)}...`).start();

    try {
      const res = await fetch(`${REGISTRY_URL}/api/skills/${skillName}`);
      if (!res.ok) {
        spinner.fail(`Skill ${chalk.cyan(skillName)} not found`);
        process.exit(1);
      }

      const data = (await res.json()) as { skill: { skillMd: string; name: string } };
      const skillMd = data.skill?.skillMd;

      if (!skillMd) {
        spinner.fail("Skill content not available");
        process.exit(1);
      }

      mkdirSync(SKILLS_DIR, { recursive: true });
      const outPath = join(SKILLS_DIR, `${skillName}.md`);
      const { writeFileSync } = await import("fs");
      writeFileSync(outPath, skillMd, "utf-8");

      // Track download
      await fetch(`${REGISTRY_URL}/api/skills/${skillName}`, { method: "POST" }).catch(() => {});

      spinner.succeed(`Installed ${chalk.cyan(skillName)} to ${chalk.dim(outPath)}`);
    } catch (err) {
      spinner.fail(`Failed to install: ${err instanceof Error ? err.message : String(err)}`);
      process.exit(1);
    }
  });

// ─── search ───────────────────────────────────────────────────────────────────
program
  .command("search <query>")
  .alias("s")
  .description("Search for skills in the registry")
  .option("-l, --limit <n>", "Number of results", "10")
  .action(async (query: string, opts: { limit: string }) => {
    const spinner = ora("Searching...").start();

    try {
      const url = `${REGISTRY_URL}/api/skills?q=${encodeURIComponent(query)}&limit=${opts.limit}`;
      const res = await fetch(url);
      const data = (await res.json()) as { skills: Array<{ skill: { displayName: string; name: string; description: string; downloadCount: number } }> };

      spinner.stop();

      if (!data.skills?.length) {
        console.log(chalk.yellow(`No results for "${query}"`));
        return;
      }

      console.log(chalk.bold(`\nResults for "${query}":\n`));
      for (const { skill } of data.skills) {
        console.log(`  ${chalk.cyan(skill.name.padEnd(40))} ${chalk.dim(skill.description.slice(0, 60))}`);
      }
      console.log();
    } catch (err) {
      spinner.fail(`Search failed: ${err instanceof Error ? err.message : String(err)}`);
      process.exit(1);
    }
  });

// ─── list ─────────────────────────────────────────────────────────────────────
program
  .command("list")
  .alias("ls")
  .description("List installed skills")
  .action(() => {
    if (!existsSync(SKILLS_DIR)) {
      console.log(chalk.yellow("No skills installed yet."));
      console.log(chalk.dim(`Run: foundrystash install <skill-name>`));
      return;
    }

    const files = readdirSync(SKILLS_DIR).filter((f) => f.endsWith(".md"));

    if (files.length === 0) {
      console.log(chalk.yellow("No skills installed yet."));
      return;
    }

    console.log(chalk.bold(`\nInstalled skills (${files.length}):\n`));
    files.forEach((f) => {
      console.log(`  ${chalk.cyan(f.replace(".md", ""))}`);
    });
    console.log();
  });

// ─── info ─────────────────────────────────────────────────────────────────────
program
  .command("info <skill-name>")
  .description("Show details about a skill")
  .action(async (skillName: string) => {
    const spinner = ora(`Fetching info for ${chalk.cyan(skillName)}...`).start();

    try {
      const res = await fetch(`${REGISTRY_URL}/api/skills/${skillName}`);
      if (!res.ok) {
        spinner.fail(`Skill ${chalk.cyan(skillName)} not found`);
        process.exit(1);
      }

      const { skill, author } = (await res.json()) as {
        skill: { displayName: string; version: string; description: string; downloadCount: number; ratingAvg: string | null; license: string | null; tags: string[] };
        author: { username: string | null; name: string | null } | null;
      };

      spinner.stop();
      console.log();
      console.log(chalk.bold(`  ${skill.displayName} `) + chalk.dim(`v${skill.version}`));
      console.log(`  ${chalk.dim(skill.description)}`);
      console.log();
      console.log(`  ${chalk.dim("Author  ")} ${author?.username ?? author?.name ?? "Unknown"}`);
      console.log(`  ${chalk.dim("License ")} ${skill.license ?? "Unknown"}`);
      console.log(`  ${chalk.dim("Downloads")} ${skill.downloadCount}`);
      if (skill.ratingAvg) console.log(`  ${chalk.dim("Rating  ")} ⭐ ${parseFloat(skill.ratingAvg).toFixed(1)}/5`);
      if (skill.tags?.length) console.log(`  ${chalk.dim("Tags    ")} ${skill.tags.join(", ")}`);
      console.log();
      console.log(`  ${chalk.dim(`foundrystash install ${skillName}`)}`);
      console.log();
    } catch (err) {
      spinner.fail(`Failed: ${err instanceof Error ? err.message : String(err)}`);
      process.exit(1);
    }
  });

program.parse();
