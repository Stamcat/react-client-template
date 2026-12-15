// Single source of truth for .apm/skills/** variant resolution — consumed by apm.js (manifest
// path/alias entries) and index.js (local-copy mode), so both resolve a skill's variant from the
// same canonical tree (root .apm/skills/<skill>/<variant>/SKILL.md, hand-edited in one place;
// .github/skills is a symlink to it, not a separate copy).
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// SHARED: one copy, identical regardless of architecture/styling/state choices — no variant folder.
export const SHARED_SKILLS = ["accessibility", "data-validation", "logging", "unit-testing", "design-fidelity"];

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

// Package-local mirror of the root .github/skills tree, synced via `npm run sync:skills`. The root
// copy itself isn't published to npm (see this package's package.json "files" list), so local-copy
// mode reads from this bundled mirror instead of reaching up to the monorepo root at runtime.
const PACKAGE_SKILLS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "skills");

function skillSourceDir(skill, choices) {
    const variant = resolveVariant(skill, choices);
    return variant ? path.join(PACKAGE_SKILLS_DIR, skill, variant) : path.join(PACKAGE_SKILLS_DIR, skill);
}

// Copies every skill a project needs into targetDir/.github/skills/<skill>/SKILL.md, resolving each
// variant-based skill down to the single variant the given choices selected.
export async function copySkills(targetDir, choices) {
    const destSkillsDir = path.join(targetDir, ".github", "skills");
    for (const skill of allSkills()) {
        await fs.cp(skillSourceDir(skill, choices), path.join(destSkillsDir, skill), { recursive: true });
    }
}
