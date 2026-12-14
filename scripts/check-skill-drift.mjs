// Catches the exact bug that prompted this script: project-structure/SKILL.md's "Nesting"/
// "Separating UI from business logic"/"Verifying the move" sections were added to one architecture
// variant but never propagated to the others, so an agent scaffolding a different architecture read
// stale instructions missing the `children/` subfolder rule entirely. The three variants
// (.github/skills/project-structure/{vite,nextjs,rsc}/SKILL.md) are each hand-edited directly —
// only their "Top-level `src/` layout" section (and the frontmatter description) is allowed to
// diverge, since that documents each architecture's actual routing convention. Everything from
// "## A component folder is a self-contained unit" onward must match verbatim across all three.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SHARED_SECTION_MARKER = "## A component folder is a self-contained unit";

const PROJECT_STRUCTURE_DIR = path.join(REPO_ROOT, ".github", "skills", "project-structure");
const CANONICAL_VARIANT = "vite";
const OTHER_VARIANTS = ["nextjs", "rsc"];

function sharedTail(contents) {
    const index = contents.indexOf(SHARED_SECTION_MARKER);
    if (index === -1) {
        throw new Error(`Expected to find "${SHARED_SECTION_MARKER}" in project-structure/SKILL.md`);
    }
    return contents.slice(index);
}

async function checkProjectStructureDrift() {
    const canonicalPath = path.join(PROJECT_STRUCTURE_DIR, CANONICAL_VARIANT, "SKILL.md");
    const canonical = sharedTail(await fs.readFile(canonicalPath, "utf8"));

    const failures = [];
    for (const variant of OTHER_VARIANTS) {
        const copyPath = path.join(PROJECT_STRUCTURE_DIR, variant, "SKILL.md");
        const copy = sharedTail(await fs.readFile(copyPath, "utf8"));
        if (copy !== canonical) {
            failures.push(path.relative(REPO_ROOT, copyPath));
        }
    }

    if (failures.length > 0) {
        console.error(
            `project-structure/SKILL.md has drifted from ${path.relative(REPO_ROOT, canonicalPath)} ` +
                `(everything from "${SHARED_SECTION_MARKER}" onward must match verbatim) in:\n` +
                failures.map((f) => `  - ${f}`).join("\n") +
                "\n\nCopy the shared body from the vite variant into the listed file(s), keeping only " +
                '"## Top-level `src/` layout" (and the frontmatter description) architecture-specific.',
        );
        process.exitCode = 1;
    }
}

await checkProjectStructureDrift();
