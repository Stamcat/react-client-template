// Writes apm.yml declaring this project's shareable skills as an APM (microsoft/apm) dependency,
// in place of copying those skill files directly — see src/skills.js for the tier split.
import fs from "node:fs/promises";
import path from "node:path";
import { SHAREABLE_SKILLS } from "./skills.js";

const APM_SOURCE_REPO = "Stamcat/react-client-template";

export function buildApmManifest(projectName) {
    const skillLines = SHAREABLE_SKILLS.map((skill) => `        - ${skill}`).join("\n");
    // Single target (copilot → .github/skills) keeps APM-sourced skills at the same canonical path
    // the locally-copied tier uses, so AGENTS.md's one skills table + pointer files cover both.
    return `name: ${projectName}
version: 0.1.0
targets: [copilot]
dependencies:
  apm:
    - git: ${APM_SOURCE_REPO}
      skills:
${skillLines}
`;
}

export async function writeApmManifest(targetDir, projectName) {
    await fs.writeFile(path.join(targetDir, "apm.yml"), buildApmManifest(projectName));
}

// Removes the shareable skill folders that copyDir already placed in the generated project,
// since APM mode sources them from the manifest above instead of a local copy.
export async function removeShareableSkills(targetDir) {
    const skillsDir = path.join(targetDir, ".github", "skills");
    for (const skill of SHAREABLE_SKILLS) {
        await fs.rm(path.join(skillsDir, skill), { recursive: true, force: true });
    }
}
