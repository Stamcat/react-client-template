// Single source of truth for which .github/skills/** entries are APM-shareable vs. project-resolved.
// Mirrors options.js's pattern: a plain data module the CLI and any future apm.yml writer both import.

// SHAREABLE: convention-only skills that don't encode an architecture/styling/state choice —
// safe to source from a tracked git dependency (APM) instead of being copied per project.
export const SHAREABLE_SKILLS = ["accessibility", "data-validation", "logging", "unit-testing", "playwright-testing", "design-fidelity"];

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
