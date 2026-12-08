// Regenerates packages/create-app/templates/base's shared AI-instruction copies from the root repo
// so SHAREABLE_SKILLS and AGENTS.md's shared body have exactly one hand-edited source (the root).
// PROJECT_RESOLVED_SKILLS are intentionally excluded: several of them (e.g. styling) carry
// deliberate per-template wording differences from their root counterpart and must stay hand-edited.
// Run via `npm run sync:skills` after editing root .github/skills/<shareable skill>/ or AGENTS.md.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SHAREABLE_SKILLS, TEMPLATE_ONLY_SKILLS } from "../packages/create-app/src/skills.js";

const REPO_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEMPLATE_BASE = path.join(REPO_ROOT, "packages", "create-app", "templates", "base");

async function syncSkills() {
    const srcSkillsDir = path.join(REPO_ROOT, ".github", "skills");
    const destSkillsDir = path.join(TEMPLATE_BASE, ".github", "skills");
    for (const skill of SHAREABLE_SKILLS) {
        const destDir = path.join(destSkillsDir, skill);
        await fs.rm(destDir, { recursive: true, force: true });
        await fs.cp(path.join(srcSkillsDir, skill), destDir, { recursive: true });
    }
}

// Strips the root-only marked block, swaps the repo name for the {{projectName}} template token,
// and appends TEMPLATE_ONLY_SKILLS rows that only ever exist in the template's own skills table.
function toTemplateAgents(rootContents) {
    const stripped = rootContents.replace(/<!-- root-only:start -->[\s\S]*?<!-- root-only:end -->\n\n/, "");
    const retitled = stripped.replace(/^# Agent Instructions — .+$/m, "# Agent Instructions — {{projectName}}");
    const templateOnlyRows = TEMPLATE_ONLY_SKILLS
        .map(({ name, row }) => `| ${row} | [${name}](.github/skills/${name}/SKILL.md) |\n`)
        .join("");
    return retitled.replace("\n\nThis skill set is a starting point", `\n${templateOnlyRows}\nThis skill set is a starting point`);
}

async function syncAgents() {
    const rootContents = await fs.readFile(path.join(REPO_ROOT, "AGENTS.md"), "utf8");
    await fs.writeFile(path.join(TEMPLATE_BASE, "AGENTS.md"), toTemplateAgents(rootContents));
}

await syncSkills();
await syncAgents();
console.log("Synced .github/skills/** and AGENTS.md into packages/create-app/templates/base/.");
