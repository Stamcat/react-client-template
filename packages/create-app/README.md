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
- **Skills source**: clone the app-standards skills into the project (default), or connect to
  [APM](https://github.com/microsoft/apm) instead — see "Skills source" below.

Options not yet implemented for the architecture you picked are shown as "(coming soon)" and
re-prompt if chosen. `npm install` runs automatically in the generated project once every choice
is made.

## Skills source

Only the skills with no architecture/styling/state-specific content are eligible for APM —
`accessibility`, `data-validation`, `logging`, `unit-testing`, `playwright-testing`,
`design-fidelity` (see `src/skills.js`). The rest (`component-architecture`, `loading-states`, `routing`,
`state-management`, `styling`) are the record of a choice this CLI already resolved for you, so
they're always copied locally regardless of which skills source you pick.

Choosing APM requires the [`apm` CLI](https://github.com/microsoft/apm) to already be installed.
It skips copying the eligible skills and instead writes an `apm.yml` declaring them as a
dependency on this repo — run `apm install` in the generated project to fetch them.

`apm.yml` declares a single target, `copilot`, so `apm install` writes skills to the same
`.github/skills/` path the "clone" option uses — never a separate per-tool copy (e.g. a `.claude/`
folder). That keeps every agent's instructions centralized at `AGENTS.md` + `.github/skills/`,
read through the pointer files described in the generated project's own `AGENTS.md`, regardless of
which skills source you pick.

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
| `CREATE_APP_SKILLS_SOURCE` | `clone`, `apm` |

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
