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

Every skill under the repo's `.apm/skills/` is resolved per project from the same canonical
tree (see `src/skills.js`): `accessibility`, `data-validation`, `logging`, `unit-testing`, and
`design-fidelity` are shared verbatim across every project, while `component-architecture`,
`loading-states`, `playwright-testing`, `project-structure`, and `routing` vary by architecture,
`styling` varies by styling choice, and `state-management` varies by state-management choice.
(`.github/skills` in this repo is a symlink to `.apm/skills`, not a separate copy — `.apm/` is this
repo's own APM primitives directory, which is what makes its `apm.yml` installable in the first
place.)

- **Clone (default)**: this CLI copies every skill straight from a package-local mirror of the
  canonical tree (`packages/create-app/skills/`, kept in sync via `npm run sync:skills`),
  resolving each variant-based skill down to the single variant your choices selected, into the
  generated project's own `.github/skills/<skill>/SKILL.md`.
- **APM**: instead of copying anything, the CLI writes an `apm.yml` declaring this repo
  (`Stamcat/react-client-template`) as an APM dependency — one grouped entry listing the shared
  skills, plus one `path:`+`alias:` entry per variant-based skill pointing at
  `.apm/skills/<skill>/<resolvedVariant>` in this repo. `alias:` installs the directory to
  `.github/skills/<skill>/` in the consumer, so both skills sources land at the exact same path
  — no AGENTS.md rewrite needed either way. Choosing APM requires the
  [`apm` CLI](https://github.com/microsoft/apm) to already be installed; run `apm install` in the
  generated project to fetch the declared skills.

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
