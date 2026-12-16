// Catches the exact bug project-structure/SKILL.md's "Separating UI from business logic" section
// describes: a component folder gains its first business-logic file (slice.ts/sagas.ts/api.ts/
// schemas.ts/distillers.ts) and the UI file, styles, and tests should drop one level into a
// components/ subfolder, but tests and the type-checker stay green even if that move never
// happens. This walks every src/ tree in the repo (the root app and every create-app template
// combination) looking for a folder that still has its `<Name>.tsx` sitting next to a
// business-logic file with no components/ subfolder to hold it. The nesting shape is the AI
// default, not a hard requirement (see that skill's "not a hard requirement" note), so this warns
// instead of failing the build — a deliberate deviation is fine, this just surfaces the unintended
// ones. Not part of `npm run lint`: run `npm run lint:component-folder-shape` directly (per
// project-structure/SKILL.md's "Verifying the move") after a change that adds a component folder's
// first business-logic file, rather than on every lint pass.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKIP_DIR_NAMES = new Set(["node_modules", ".git", ".apm", "dist", "build", "coverage", "__tests__", "children"]);
const BUSINESS_LOGIC_FILES = ["slice.ts", "sagas.ts", "api.ts", "schemas.ts", "distillers.ts"];

async function findSrcDirs(dir, results) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
        if (!entry.isDirectory() || SKIP_DIR_NAMES.has(entry.name)) continue;
        const entryPath = path.join(dir, entry.name);
        if (entry.name === "src") {
            results.push(entryPath);
            continue;
        }
        await findSrcDirs(entryPath, results);
    }
}

async function findViolations(dir, failures) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const fileNames = entries.filter((e) => e.isFile()).map((e) => e.name);
    const subDirs = entries.filter((e) => e.isDirectory() && !SKIP_DIR_NAMES.has(e.name));

    const folderName = path.basename(dir);
    const hasOwnUiFile = fileNames.includes(`${folderName}.tsx`);
    const hasBusinessLogicFile = fileNames.some((name) => BUSINESS_LOGIC_FILES.includes(name));
    const hasComponentsSubfolder = subDirs.some((d) => d.name === "components");

    if (hasOwnUiFile && hasBusinessLogicFile && !hasComponentsSubfolder) {
        failures.push(path.relative(REPO_ROOT, dir));
    }

    for (const subDir of subDirs) {
        await findViolations(path.join(dir, subDir.name), failures);
    }
}

async function checkComponentFolderShape() {
    const srcDirs = [];
    await findSrcDirs(REPO_ROOT, srcDirs);

    const failures = [];
    for (const srcDir of srcDirs) {
        await findViolations(srcDir, failures);
    }

    if (failures.length > 0) {
        console.warn(
            "Component folder(s) have a UI file sitting next to a business-logic file with no " +
                "components/ subfolder (see project-structure SKILL.md's \"Separating UI from business " +
                "logic\"):\n" +
                failures.map((f) => `  - ${f}`).join("\n") +
                "\n\nThis is the AI-generated default shape, not a hard requirement — nest the component " +
                "file, its styles, and their __tests__/ one level deeper in a components/ subfolder unless " +
                "this folder intentionally deviates.",
        );
    }
}

await checkComponentFolderShape();
