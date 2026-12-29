// Single source of truth for .apm/skills/** variant resolution — consumed by apm.js (apm.yml
// manifest) and this module's own fetch-script builder, so every generated project resolves a
// skill's variant from the same canonical tree (root .apm/skills/<skill>/<variant>/SKILL.md,
// hand-edited in one place; .github/skills is a symlink to it, not a separate copy).
import path from "node:path";
import fs from "node:fs/promises";

export const APM_SOURCE_REPO = "Stamcat/react-client-template";

// SHARED: one copy, identical regardless of architecture/styling/state choices — no variant folder.
export const SHARED_SKILLS = ["accessibility", "data-validation", "logging", "unit-testing", "design-fidelity", "lint-formatting-determinism"];

// Skills whose content varies by architecture (vite/nextjs/rsc).
export const ARCHITECTURE_SKILLS = ["component-architecture", "loading-states", "playwright-testing", "project-structure", "routing"];

// Skills whose content varies by styling choice (none/sass/css-modules/tailwind/emotion).
export const STYLING_SKILLS = ["styling"];

// Skills whose content varies by state-management choice (none/redux-saga/redux-thunk).
export const STATE_SKILLS = ["state-management"];

export function allSkills() {
    return [...SHARED_SKILLS, ...ARCHITECTURE_SKILLS, ...STYLING_SKILLS, ...STATE_SKILLS];
}

// Resolves which variant folder (if any) a skill needs for the given choices. Returns null for a
// SHARED_SKILLS entry, which has no variant subfolder.
export function resolveVariant(skill, choices) {
    if (ARCHITECTURE_SKILLS.includes(skill)) return choices.architecture;
    if (STYLING_SKILLS.includes(skill)) return choices.styling;
    if (STATE_SKILLS.includes(skill)) return choices.state;
    return null;
}

function skillEntries(choices) {
    return allSkills().map((skill) => {
        const variant = resolveVariant(skill, choices);
        return { name: skill, source: variant ? `${skill}/${variant}` : skill };
    });
}

// Builds a standalone script (needs only `git`, nothing from this repo bundled in) that a generated
// project can re-run any time to pull a fresh copy of its skills straight out of APM_SOURCE_REPO's
// .apm/skills — this repo never ships or commits a copy of that skill content anywhere else.
export function buildSkillsFetchScript(choices) {
    const skills = JSON.stringify(skillEntries(choices), null, 4);
    return `#!/usr/bin/env node
// Re-run with \`npm run skills:sync\` any time to refresh .github/skills/ from the source repo.
import { mkdtempSync, rmSync, cpSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const REPO = "https://github.com/${APM_SOURCE_REPO}.git";
const SKILLS = ${skills};

function run(cmd, args) {
    const result = spawnSync(cmd, args, { stdio: "inherit" });
    if (result.status !== 0) {
        console.error(\`\${cmd} \${args.join(" ")} failed\`);
        process.exit(result.status ?? 1);
    }
}

const tmpDir = mkdtempSync(path.join(tmpdir(), "skills-fetch-"));
try {
    run("git", ["clone", "--depth", "1", "--filter=blob:none", "--sparse", REPO, tmpDir]);
    run("git", ["-C", tmpDir, "sparse-checkout", "set", ".apm/skills"]);

    const destRoot = path.join(process.cwd(), ".github", "skills");
    for (const { name, source } of SKILLS) {
        cpSync(path.join(tmpDir, ".apm", "skills", source), path.join(destRoot, name), { recursive: true, force: true });
    }
    console.log(\`Synced \${SKILLS.length} skills from ${APM_SOURCE_REPO} into .github/skills/.\`);
} finally {
    rmSync(tmpDir, { recursive: true, force: true });
}
`;
}

// Writes the fetch script into the generated project and wires it up as an npm script, then runs
// it once so the project starts with skills already populated.
export async function writeSkillsFetchScript(targetDir, choices) {
    const scriptPath = path.join(targetDir, "scripts", "fetch-skills.mjs");
    await fs.mkdir(path.dirname(scriptPath), { recursive: true });
    await fs.writeFile(scriptPath, buildSkillsFetchScript(choices));

    const pkgPath = path.join(targetDir, "package.json");
    const pkg = JSON.parse(await fs.readFile(pkgPath, "utf8"));
    pkg.scripts = Object.fromEntries(
        Object.entries({ ...pkg.scripts, "skills:sync": "node scripts/fetch-skills.mjs" }).sort(([a], [b]) => a.localeCompare(b)),
    );
    await fs.writeFile(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
}

