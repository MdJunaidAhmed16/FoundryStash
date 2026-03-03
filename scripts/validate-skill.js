#!/usr/bin/env node
/**
 * Validates a skill directory against the JSON Schema and required file checks.
 * Usage: node scripts/validate-skill.js skills/<category>/<skill-id>
 */
const fs = require("fs");
const path = require("path");

const skillDir = process.argv[2];
if (!skillDir) {
  console.error("Usage: node scripts/validate-skill.js <skill-directory>");
  process.exit(1);
}

const fullPath = path.resolve(process.cwd(), skillDir);

let errors = [];
let warnings = [];

// ─── 1. Check required files ──────────────────────────────────────────────────
const requiredFiles = ["skill.json", "README.md", "skill.md", "LICENSE"];
for (const file of requiredFiles) {
  const filePath = path.join(fullPath, file);
  if (!fs.existsSync(filePath)) {
    errors.push(`Missing required file: ${file}`);
  }
}

if (errors.length > 0) {
  console.error(`\n❌ Validation failed for ${skillDir}:`);
  errors.forEach((e) => console.error(`  • ${e}`));
  process.exit(1);
}

// ─── 2. Parse and validate skill.json ─────────────────────────────────────────
const manifestPath = path.join(fullPath, "skill.json");
let manifest;
try {
  manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
} catch (e) {
  console.error(`\n❌ Could not parse skill.json: ${e.message}`);
  process.exit(1);
}

// ─── 3. Validate against JSON Schema ─────────────────────────────────────────
const schemaPath = path.join(process.cwd(), "schemas", "skill.schema.json");
if (fs.existsSync(schemaPath)) {
  try {
    const Ajv = require("ajv");
    const ajv = new Ajv({ allErrors: true });
    const schema = JSON.parse(fs.readFileSync(schemaPath, "utf-8"));
    const validate = ajv.compile(schema);
    const valid = validate(manifest);
    if (!valid) {
      validate.errors?.forEach((e) => {
        errors.push(`${e.instancePath || "root"}: ${e.message}`);
      });
    }
  } catch (e) {
    warnings.push(`Could not run JSON Schema validation (ajv not installed): ${e.message}`);
  }
}

// ─── 4. Security checks ───────────────────────────────────────────────────────
const skillMdContent = fs.readFileSync(path.join(fullPath, "skill.md"), "utf-8");
const suspiciousPatterns = [
  /eval\s*\(/,
  /require\s*\(['"]/,
  /import\s*\(/,
  /fetch\s*\(/,
  /__import__/,
  /subprocess/,
  /os\.system/,
];
for (const pattern of suspiciousPatterns) {
  if (pattern.test(skillMdContent)) {
    warnings.push(`Potentially suspicious pattern in skill.md: ${pattern}`);
  }
}

// ─── 5. Field validations ─────────────────────────────────────────────────────
if (!manifest.name || !/^[a-z0-9-]+$/.test(manifest.name)) {
  errors.push("'name' must be kebab-case (lowercase letters, numbers, hyphens only)");
}
if (!manifest.version || !/^\d+\.\d+\.\d+$/.test(manifest.version)) {
  errors.push("'version' must follow semver (e.g. 1.0.0)");
}
if (!manifest.description || manifest.description.length < 20) {
  errors.push("'description' must be at least 20 characters");
}
if (!manifest.author?.handle) {
  errors.push("'author.handle' is required");
}

// Ensure skill.md filename matches entryPoint
const entryPoint = manifest.entryPoint ?? "skill.md";
if (!fs.existsSync(path.join(fullPath, entryPoint))) {
  errors.push(`Entry point '${entryPoint}' not found in skill directory`);
}

// ─── 6. Report ────────────────────────────────────────────────────────────────
if (errors.length > 0) {
  console.error(`\n❌ Validation failed for ${skillDir} (${errors.length} error${errors.length > 1 ? "s" : ""}):`);
  errors.forEach((e) => console.error(`  • ${e}`));
  process.exit(1);
}

if (warnings.length > 0) {
  console.warn(`\n⚠️  Warnings for ${skillDir}:`);
  warnings.forEach((w) => console.warn(`  • ${w}`));
}

console.log(`\n✅ ${skillDir} (${manifest.name}@${manifest.version}) is valid`);
process.exit(0);
