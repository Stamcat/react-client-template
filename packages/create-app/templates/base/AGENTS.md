# Agent Instructions — {{projectName}}

This file is the canonical source of AI coding instructions for this repository. `CLAUDE.md`,
`.github/copilot-instructions.md`, `GEMINI.md`, and `.cursor/rules/app-standards.mdc` all point
back to this file instead of duplicating its content, so Claude, GitHub Copilot, Gemini, and
Cursor all pick up the same rules. Grok (via `grok-cli`) and GPT (via OpenAI Codex) read
`AGENTS.md` directly and need no pointer file.

## App Standards

Treat all application code as app-standard code for AI guidance and code review: use the patterns
below everywhere unless a file is explicitly being left untouched.

The lint and dependency rules enforced by this repo's config (`eslint.config.js`,
`scripts/.dependency-cruiser-check.cjs`, `.npmpackagejsonlintrc.json`, etc.) are binding on every
line of code written or edited, whether or not that specific rule is called out by name in this
file or a skill doc — a skill's silence on a rule is not permission to violate it. Run
`npm run lint` to check, don't guess.

Prefer named exports for app code and avoid default exports unless there is a clear, justified
exception such as framework-required lazy loading. New components and modules should use
`export const Foo = ...` and named imports by default.

Keep function names short and meaningful — 2-3 words that name the action and its subject
(`setLogDestinations`, `loadClientProfile`). Don't stack qualifiers onto a name to describe every
caller or code path that reaches it; the function's job is implied by its module and its one
short doc comment, not by its name.

Code comments must be a single short line stating something the code itself can't show (a
non-obvious reason, ordering constraint, or gotcha) — never a restatement of what the next line
does. Do not write multi-line or multi-paragraph comments in source files; if something needs
that much explanation, it belongs in this file, a skill doc, or a PR description instead.

When writing or editing styles/markup, prefer semantic HTML5 elements and Sass nesting over adding
a `className` for every element. Read [styling](.github/skills/styling/none/SKILL.md) before touching
SCSS/markup — a `className` is only justified for structural/layout blocks or to disambiguate
sibling elements of the same tag, not as a default habit.

Any new or modified markup must be accessible: semantic structure, labeled form controls,
keyboard/focus support, and sufficient color contrast. Read
[accessibility](.github/skills/accessibility/SKILL.md) before touching component markup. This is a
requirement for every new component and every component being refactored, applied as part of the
same change — not a follow-up task only done when explicitly asked for an a11y review.

All new code requires a meaningful Jest unit test in the same change — read
[unit-testing](.github/skills/unit-testing/SKILL.md) for what counts as meaningful versus
superficial, and when to reach for snapshot testing. A new route, page, or user-facing flow also
needs a Playwright end-to-end spec covering its happy path — read
[playwright-testing](.github/skills/playwright-testing/vite/SKILL.md) before adding one.

## App Standards Skills

Detailed, topic-specific conventions live as skills under `.github/skills/` rather than inline
here, so this file stays a short index as the rule set grows. Read the linked skill before
touching the corresponding area of application code:

Reading a skill is a precondition, not optional reference material. Before writing or editing any
code in a domain listed below, read that skill's `SKILL.md` first — in the same turn, before
producing the first line of code — even if you already believe you know the convention. This is
per-domain, per-task: having read one skill earlier in the session does not satisfy the
requirement for a different domain, and reading a skill only to fix a violation after a lint or
test failure surfaced it does not satisfy this rule either. The skill must be read before
authoring, not after.

| Topic | Skill |
| --- | --- |
| Top-level `src/` layout, component folder contents, nesting rules | [project-structure](.github/skills/project-structure/vite/SKILL.md) |
| SCSS/CSS Modules, responsive design, shared UI component usage | [styling](.github/skills/styling/none/SKILL.md) |
| Import boundaries, self-sufficiency, internal ordering, mount-effect guards | [component-architecture](.github/skills/component-architecture/vite/SKILL.md) |
| Redux Toolkit + redux-saga, slice/saga colocation | [state-management](.github/skills/state-management/redux-saga/SKILL.md) |
| Routes vs query strings | [routing](.github/skills/routing/vite/SKILL.md) |
| Zod schemas at data boundaries (API, storage, URL, postMessage/webview) | [data-validation](.github/skills/data-validation/SKILL.md) |
| Semantic structure, ARIA, keyboard/focus, color contrast | [accessibility](.github/skills/accessibility/SKILL.md) |
| Catch-block error logs, saga API-response debug logs, warn vs error levels | [logging](.github/skills/logging/SKILL.md) |
| Skeleton loaders for deep-linkable routes' initial loading state | [loading-states](.github/skills/loading-states/vite/SKILL.md) |
| Meaningful Jest unit tests, required coverage for new code, snapshot-testing limits | [unit-testing](.github/skills/unit-testing/SKILL.md) |
| Playwright e2e specs for new features/routes | [playwright-testing](.github/skills/playwright-testing/vite/SKILL.md) |
| Sourcing/verifying visual references (Figma, screenshots) before and after implementing a design | [design-fidelity](.github/skills/design-fidelity/SKILL.md) |
| Prettier/ESLint rules to resolve and apply before writing `.ts`/`.tsx` code, plus the mandatory post-edit lint pass | [lint-formatting-determinism](.github/skills/lint-formatting-determinism/SKILL.md) |

This skill set is a starting point, not a ceiling. As the app matures and new cross-cutting
conventions emerge (a new data-fetching pattern, a testing convention, a performance budget, a
rule about a newly-introduced legacy area), add a new skill folder under `.apm/skills/` rather
than growing this file — keep this file to the index table and the enforcement summary below.

Every skill lives as a flat, same-level `.github/skills/<name>/` sibling in a **generated** project
(`apm install`'s `alias:` entries, written by `packages/create-app/src/apm.js`, land each
variant-based skill at that single flat path), and several skills link to each other with relative
paths (e.g. `../styling/SKILL.md`) that depend on that flattened, single-level layout. This root
checkout's own canonical `.apm/skills/` tree (symlinked from `.github/skills`) is the one
exception: several skills there additionally nest an `<variant>/` subfolder (one per
architecture/styling/state choice) one level below the skill name, since this tree is the
multi-variant source every generated project resolves a single variant from — never nest a skill
under another skill's folder, or install one to a different parent directory; either breaks every
relative link pointing at it.

## Enforcement summary

Dependency-cruiser rules run against the config at `scripts/.dependency-cruiser-check.cjs`. Add a
row here — and a matching rule in `eslint.config.js` and/or
`scripts/.dependency-cruiser-check.cjs` — every time a new convention below becomes machine
enforceable, so this table stays the single place to check whether a rule is actually checked by
tooling or relies on review.

Mobile-first responsive styling, preferring routes over query strings for distinct views, and the
conventions in each skill's own "not machine-enforced" notes are expectations to follow but aren't
machine-enforced — check for them in review. Reading a domain's skill before authoring in it (not
just after a failure surfaces a violation) is likewise not machine-enforced and should be checked
in review the same way.

`project-structure/SKILL.md`'s three architecture variants (`vite`/`nextjs`/`rsc`) are each
hand-edited directly, but `scripts/check-skill-drift.mjs` (run in CI) fails if their shared body
ever diverges — a real structural mistake once reached an agent this way, back when nothing
checked for that drift.

`project-structure/SKILL.md`'s "Separating UI from business logic" nesting shape — a component
folder's `<Name>.tsx` dropping into a `components/` subfolder once the folder also holds a
business-logic file (`slice.ts`/`sagas.ts`/`api.ts`/`schemas.ts`/`distillers.ts`) — is the
AI-generated default, not a hard requirement (see that section's "not a hard requirement" note),
so `scripts/check-component-folder-shape.mjs` (run via `npm run lint:component-folder-shape`, part
of `npm run lint`) only warns, unlike `check-skill-drift.mjs`'s hard failure for skill-doc drift:
it prints a warning, without failing the build, if any `src/` folder in the repo (root app or any
create-app template) has a UI file sitting next to a business-logic file with no `components/`
subfolder: a deliberate deviation is fine and won't block anything, since this script isn't part
of `npm run lint` — it's a one-off check an agent runs after a change that adds a component
folder's first business-logic file (see that section's "Verifying the move"), not something run on
every lint pass.

Run `npm run lint` (ESLint + dependency-cruiser + package lint) and `npm run test` before finishing
any change. Run `npm run test:e2e` as well when the change adds or touches a route, page, or
user-facing flow.

Any edit that touches a `.ts`/`.tsx` file requires running `npx eslint <changed files>` against
those files specifically — not just a type-check and `npm run test` — before presenting the change
as complete. A full `npm run lint` pass covers this too, but don't substitute a type-check alone or
defer linting to a follow-up turn: a lint pass is part of finishing the edit, not a fix-it step
done only if something is flagged afterward.
