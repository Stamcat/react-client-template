// Single source of truth for which .github/skills/** entries are APM-shareable vs. project-resolved.
// Mirrors options.js's pattern: a plain data module the CLI and any future apm.yml writer both import.

// SHAREABLE: convention-only skills that don't encode an architecture/styling/state choice —
// safe to source from a tracked git dependency (APM) instead of being copied per project.
export const SHAREABLE_SKILLS = ["accessibility", "data-validation", "logging", "unit-testing", "playwright-testing"];

// TEMPLATE_ONLY: skills that only make sense for a generated project, never for developing this
// template repo itself — hand-authored directly under templates/base/.github/skills/, never
// sourced from root's own .github/skills/, and omitted from root AGENTS.md's own skills table.
export const TEMPLATE_ONLY_SKILLS = [
    {
        name: "design-fidelity",
        row: "Sourcing/verifying visual references (Figma, screenshots) before and after implementing a design",
    },
];

// PROJECT_RESOLVED: skills whose content IS the record of a choice create-app already resolved
// (styling/state picks, or an architecture-specific override) — always copied, never APM-sourced.
export const PROJECT_RESOLVED_SKILLS = [
    "component-architecture",
    "loading-states",
    "routing",
    "state-management",
    "styling",
    "project-structure",
];

export function isShareableSkill(skillName) {
    return SHAREABLE_SKILLS.includes(skillName);
}
