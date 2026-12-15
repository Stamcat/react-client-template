// Regenerates packages/create-app/templates/base/AGENTS.md from the root AGENTS.md, since that
// package isn't published with access to the monorepo root (see this package's package.json
// "files" list). Skills are never copied this way — every generated project fetches skills
// straight from .apm/skills via the apm.yml manifest written in src/apm.js. Run via
// `npm run sync:agents-template` after editing AGENTS.md.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEMPLATE_BASE = path.join(REPO_ROOT, "packages", "create-app", "templates", "base");

// Strips the root-only marked block and swaps the repo name for the {{projectName}} template token.
function toTemplateAgents(rootContents) {
    const stripped = rootContents.replace(/<!-- root-only:start -->[\s\S]*?<!-- root-only:end -->\n\n/, "");
    return stripped.replace(/^# Agent Instructions — .+$/m, "# Agent Instructions — {{projectName}}");
}

async function syncAgents() {
    const rootContents = await fs.readFile(path.join(REPO_ROOT, "AGENTS.md"), "utf8");
    await fs.writeFile(path.join(TEMPLATE_BASE, "AGENTS.md"), toTemplateAgents(rootContents));
}

await syncAgents();
console.log("Synced AGENTS.md into packages/create-app/templates/base/.");

