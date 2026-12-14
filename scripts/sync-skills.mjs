// Regenerates packages/create-app/skills/ (the package-local mirror bundled in the npm package,
// since package.json's "files" doesn't ship the monorepo root) and packages/create-app/templates/
// base/AGENTS.md from the root repo, so the entire .github/skills/** tree and AGENTS.md's shared
// body have exactly one hand-edited source: the root copies.
// Run via `npm run sync:skills` after editing root .github/skills/** or AGENTS.md.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEMPLATE_BASE = path.join(REPO_ROOT, "packages", "create-app", "templates", "base");
const PACKAGE_SKILLS_DIR = path.join(REPO_ROOT, "packages", "create-app", "skills");

async function syncSkills() {
    const srcSkillsDir = path.join(REPO_ROOT, ".github", "skills");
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
console.log("Synced .github/skills/** into packages/create-app/skills/, and AGENTS.md into packages/create-app/templates/base/.");

