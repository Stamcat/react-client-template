// Writes apm.yml declaring this project's skills as an APM (microsoft/apm) dependency, in place of
// copying those skill files directly — see src/skills.js for the variant-resolution rules.
import fs from "node:fs/promises";
import path from "node:path";
import { APM_SOURCE_REPO, SHARED_SKILLS, ARCHITECTURE_SKILLS, STYLING_SKILLS, STATE_SKILLS, resolveVariant } from "./skills.js";

// path:+alias: lands every skill at .github/skills/<skill>/ in the consuming project, reading from
// .apm/skills/<skill>[/<variant>] — a scoped per-skill entry, not the `skills:` shorthand, so `apm
// install` clones only that path instead of the whole registry.
function skillEntry(skill, variant) {
    const skillPath = variant ? `${skill}/${variant}` : skill;
    return `    - git: ${APM_SOURCE_REPO}
      path: .apm/skills/${skillPath}
      alias: ${skill}
`;
}

export function buildApmManifest(projectName, choices) {
    let manifest = `name: ${projectName}
version: 0.1.0
targets: [copilot]
dependencies:
  apm:
`;

    for (const skill of [...SHARED_SKILLS, ...ARCHITECTURE_SKILLS, ...STYLING_SKILLS, ...STATE_SKILLS]) {
        manifest += skillEntry(skill, resolveVariant(skill, choices));
    }

    return manifest;
}

export async function writeApmManifest(targetDir, projectName, choices) {
    await fs.writeFile(path.join(targetDir, "apm.yml"), buildApmManifest(projectName, choices));
}
