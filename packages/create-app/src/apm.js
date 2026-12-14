// Writes apm.yml declaring this project's skills as an APM (microsoft/apm) dependency, in place of
// copying those skill files directly — see src/skills.js for the variant-resolution rules.
import fs from "node:fs/promises";
import path from "node:path";
import { SHARED_SKILLS, ARCHITECTURE_SKILLS, STYLING_SKILLS, STATE_SKILLS, resolveVariant } from "./skills.js";

const APM_SOURCE_REPO = "Stamcat/react-client-template";

// path:+alias: lands every variant-based skill at the same .github/skills/<skill>/ path the
// locally-copied tier uses, so AGENTS.md's one skills table and pointer files cover both tiers.
function variantSkillEntry(skill, variant) {
    return `    - git: ${APM_SOURCE_REPO}
      path: .github/skills/${skill}/${variant}
      alias: ${skill}
`;
}

export function buildApmManifest(projectName, choices) {
    const skillLines = SHARED_SKILLS.map((skill) => `        - ${skill}`).join("\n");
    let manifest = `name: ${projectName}
version: 0.1.0
targets: [copilot]
dependencies:
  apm:
    - git: ${APM_SOURCE_REPO}
      skills:
${skillLines}
`;

    for (const skill of [...ARCHITECTURE_SKILLS, ...STYLING_SKILLS, ...STATE_SKILLS]) {
        manifest += variantSkillEntry(skill, resolveVariant(skill, choices));
    }

    return manifest;
}

export async function writeApmManifest(targetDir, projectName, choices) {
    await fs.writeFile(path.join(targetDir, "apm.yml"), buildApmManifest(projectName, choices));
}
