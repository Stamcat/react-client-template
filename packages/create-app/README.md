# @stamcat/create-react-client-app

Project generator for [react-client-template](https://github.com/Stamcat/react-client-template):
pick the application architecture, styling approach, state-management approach, and design
system for a new React client project, then scaffolds only what you chose.

## Usage

```sh
npx @stamcat/create-react-client-app my-new-app
cd my-new-app && npm run dev
```

Or via npm's scoped-package `create` convenience:

```sh
npm create @stamcat/react-client-app my-new-app
```

If `my-new-app` is omitted, you're prompted for a project name. The target directory must not
already exist or must be empty.

## What you're prompted for

- **Architecture**: React (Vite SPA), Next.js (Pages Router), or React Server Components
  (Next.js App Router).
- **Styling**: SCSS Modules, CSS Modules, Tailwind CSS, Emotion (Vite SPA only), or none.
- **State management**: Redux Toolkit + redux-saga, Redux Toolkit + thunk, or none.
- **Design system**: `@stamcat/craftsman`, `@stamcat/chadman`, or none (default).
- **Skills source**: fetch the app-standards skills from GitHub via a local script (default), or
  connect to [APM](https://github.com/microsoft/apm) instead — see "Skills" below.

Styling options invalid for the architecture you picked (e.g. Emotion outside Vite SPA) are
omitted from the menu entirely rather than shown as unselectable. `npm install` runs automatically
in the generated project once every choice is made.

## Skills

Every skill under the repo's `.apm/skills/` is resolved per project from the same canonical
tree (see `src/skills.js`): `accessibility`, `data-validation`, `logging`, `unit-testing`, and
`design-fidelity` are shared verbatim across every project, while `component-architecture`,
`loading-states`, `playwright-testing`, `project-structure`, and `routing` vary by architecture,
`styling` varies by styling choice, and `state-management` varies by state-management choice.
(`.github/skills` in this repo is a symlink to `.apm/skills`, not a separate copy — `.apm/` is this
repo's own APM primitives directory, which is what makes its `apm.yml` installable in the first
place.)

No skill content is ever copied into this package itself — both skills sources below fetch
directly from `.apm/skills` in this repo at generation/sync time:

- **Fetch (default)**: the CLI writes a standalone `scripts/fetch-skills.mjs` into the generated
  project (needs only `git`, nothing bundled from this repo) plus a `skills:sync` npm script. Running
  `npm run skills:sync` does a shallow sparse `git clone` of this repo scoped to `.apm/skills`, copies
  just the resolved variant of each needed skill into `.github/skills/<skill>/`, then deletes the
  temporary clone. Re-run it any time to refresh skills from the source repo.
- **APM**: the CLI instead writes an `apm.yml` declaring this repo (`Stamcat/react-client-template`)
  as an APM dependency: one grouped entry listing the shared skills, plus one `path:`+`alias:` entry
  per variant-based skill pointing at `.apm/skills/<skill>/<resolvedVariant>` in this repo. `alias:`
  installs the directory to `.github/skills/<skill>/` in the consumer. `apm.yml` declares a single
  target, `copilot`, so `apm install` writes skills to that same path — never a separate per-tool
  copy (e.g. a `.claude/` folder). Requires the [`apm` CLI](https://github.com/microsoft/apm): run
  `apm install` in the generated project.

## Flags

| Flag | Effect |
| --- | --- |
| `--skip-install` | Scaffold the project but don't run `npm install` |
| `--yes` | Accept the default answer for every remaining prompt instead of asking interactively |

## Non-interactive generation

Set any of these environment variables to skip the corresponding prompt — useful for scripting
or CI:

| Variable | Values |
| --- | --- |
| `CREATE_APP_ARCHITECTURE` | `vite`, `nextjs`, `rsc` |
| `CREATE_APP_STYLING` | `none`, `sass`, `css-modules`, `tailwind`, `emotion` |
| `CREATE_APP_STATE` | `redux-saga`, `redux-thunk`, `none` |
| `CREATE_APP_DESIGN_SYSTEM` | `craftsman`, `chadman`, `none` |
| `CREATE_APP_SKILLS_SOURCE` | `fetch`, `apm` |

```sh
CREATE_APP_ARCHITECTURE=nextjs CREATE_APP_STYLING=tailwind CREATE_APP_STATE=none \
CREATE_APP_DESIGN_SYSTEM=none npx @stamcat/create-react-client-app my-new-app --skip-install
```

Not every architecture/styling pairing is valid — Emotion is Vite-only. Invalid combinations
passed via environment variables are skipped silently rather than erroring, so double-check the
generated project if you're scripting this.

## What's in the generated project

The generated project ships TypeScript, ESLint + dependency-cruiser + `npm-package-json-lint`,
Prettier, Jest + Testing Library, and Playwright, plus `AGENTS.md`-based AI coding instructions
(with pointer files for GitHub Copilot, Claude, Gemini, and Cursor) tailored to the choices you
made. See the
[root README](https://github.com/Stamcat/react-client-template#whats-included) for the full
breakdown of each option.
