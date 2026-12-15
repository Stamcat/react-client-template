// Single source of truth for .apm/skills/** variant resolution — consumed by apm.js to build the
// apm.yml manifest every generated project uses to fetch its skills straight from .apm/skills in
// this repo (root .apm/skills/<skill>/<variant>/SKILL.md, hand-edited in one place; .github/skills
// is a symlink to it, not a separate copy).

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

