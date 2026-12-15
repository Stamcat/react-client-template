// .apm/skills/** is the one hand-edited canonical skill tree (it's this repo's own APM primitives
// directory, required for apm.yml to be a valid, installable package — see src/apm.js). .github/
// skills is a symlink to it, so Copilot's local convention and APM's convention share one real
// directory with zero copies. The sole unavoidable copy this script produces is packages/create-app/
// skills/, because npm's published "files" list can't reach up to the monorepo root, so the CLI's
// local "clone" mode needs its own on-disk bundle. This script also regenerates packages/create-app/
// templates/base/AGENTS.md from the root AGENTS.md. Run via `npm run sync:skills` after editing
// .apm/skills/** or AGENTS.md.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEMPLATE_BASE = path.join(REPO_ROOT, "packages", "create-app", "templates", "base");
const PACKAGE_SKILLS_DIR = path.join(REPO_ROOT, "packages", "create-app", "skills");

async function syncSkills() {
    const srcSkillsDir = path.join(REPO_ROOT, ".apm", "skills");
    await fs.rm(PACKAGE_SKILLS_DIR, { recursive: true, force: true });
    await fs.cp(srcSkillsDir, PACKAGE_SKILLS_DIR, { recursive: true });
}

// Strips the root-only marked block and swaps the repo name for the {{projectName}} template token.
function toTemplateAgents(rootContents) {
    const stripped = rootContents.replace(/<!-- root-only:start -->[\s\S]*?<!-- root-only:end -->\n\n/, "");
    return stripped.replace(/^# Agent Instructions — .+$/m, "# Agent Instructions — {{projectName}}");
}

async function syncAgents() {
    const rootContents = await fs.readFile(path.join(REPO_ROOT, "AGENTS.md"), "utf8");
    await fs.writeFile(path.join(TEMPLATE_BASE, "AGENTS.md"), toTemplateAgents(rootContents));
}

await syncSkills();
await syncAgents();
console.log("Synced .apm/skills/** into packages/create-app/skills/, and AGENTS.md into packages/create-app/templates/base/.");

