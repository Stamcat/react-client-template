---
name: project-structure
description: 'Top-level src/ folder layout for the app standards (Next.js Pages Router variant) — file-based routes under src/pages/** stay thin, with the real markup/logic in src/components/, plus src/utils/ for cross-cutting singletons. Use when deciding where a new file belongs, or whether to add a new top-level folder, in a Next.js Pages Router project.'
---

# App Standards Project Structure

Applies to application code across the repo.

## Top-level `src/` layout

`src/` holds three kinds of top-level folders:

- `pages/` — file-based routes required by the Pages Router (see
  [routing](../routing/SKILL.md)). A file under `pages/` should stay a thin shell: wire up the
  route's data-fetching/initial dispatch and render one component from `components/` — it should
  not itself hold markup, state, or styling beyond that composition.
- `components/` — every reusable or route-level component's real implementation, each in its own
  folder. The component a `pages/**` file renders is a component here like any other.
- `utils/` — cross-cutting singleton subsystems shared across multiple components (e.g.
  `utils/redux/`, `utils/log/`). See
  [component-architecture](../component-architecture/SKILL.md)'s "single source of truth for a
  cross-cutting config decision" for what belongs here versus in a component.

Don't introduce a fourth top-level grouping (`features/`, `views/`, `modules/`) — a new component
is a new folder under `components/`, full stop.

## A component folder is a self-contained unit

Each component gets its own folder under `components/<ComponentName>/` (or nested under a parent
that owns it — see "Nesting" below) colocating everything about it:

- The component file itself (`<ComponentName>.tsx`) and its styles (see
  [styling](../styling/SKILL.md)).
- State: `slice.ts`/`sagas.ts`/`selectors.ts`/`distillers.ts` (see
  [state-management](../state-management/SKILL.md)).
- Data boundaries: `api.ts`/`schemas.ts`/`types.ts` (see
  [data-validation](../data-validation/SKILL.md)).
- `constants.ts`/`utilities.ts` for anything else local to the component (see
  [component-architecture](../component-architecture/SKILL.md) for the split between the two).
- Its own `__tests__/` folder (see [unit-testing](../unit-testing/SKILL.md)).

A component folder should never need to reach into a sibling component's folder for any of the
above — if it does, the thing it's reaching for either belongs in `utils/` (cross-cutting) or the
two components should be merged/recomposed.

## Separating UI from business logic

Once a component folder holds business logic files (state, data boundaries, or
`constants.ts`/`utilities.ts` — anything beyond the component itself and its styles), nest the UI
pieces — the component file, its styles, and their own `__tests__/` — one level deeper in a
`components/` subfolder, so the folder's root reads as "what this feature does" and `components/`
reads as "how it's rendered":

```
SideNav/
  __tests__/
  components/
    __tests__/
    SideNav.module.scss
    SideNav.tsx
  constants.ts
  distillers.ts
  slice.ts
  types.ts
```

A component folder with no business logic files (just the component, its styles, and tests) stays
flat — don't add an empty `components/` subfolder pre-emptively.

## A `utils/` subsystem can own UI too

Most `utils/<name>/` subsystems are pure logic and stay flat (e.g. `utils/log/`, `utils/redux/`).
When a subsystem genuinely renders something (e.g. a lazy-loading wrapper, a shared error
boundary), split it the same way a component folder splits once it holds business logic: keep
logic (`utilities.ts`/`constants.ts`) at the folder root, and nest the UI piece — the component
file and its own `__tests__/` — one level deeper in a `components/` subfolder:

```
utils/
  lazy/
    components/
      __tests__/
      LazyRoute.tsx
    utilities.ts
  log/
    log.ts
```

Don't add a `components/` subfolder to a `utils/` subsystem pre-emptively — only once it genuinely
renders UI.

## Nesting

- Nest a child component folder inside its parent's folder only while that child is not reused
  anywhere outside the parent (component self-sufficiency, see
  [component-architecture](../component-architecture/SKILL.md)).
- The moment a second, unrelated parent needs that child, promote it to a sibling top-level folder
  under `components/` — don't leave other components reaching down into an unrelated component's
  folder to import it.
- Put nested child component folders under a `children/` subfolder of the parent, rather than
  directly alongside the parent's own files — this keeps the parent folder's root reading as "the
  parent component itself" and `children/` as "components the parent is composed of":

```
Header/
  __tests__/
  children/
    VolumeStats/
      __tests__/
      VolumeStats.module.scss
      VolumeStats.tsx
  Header.module.scss
  Header.tsx
```

### This is the default structure, not a hard requirement

The nesting convention above (flatten when there's no business logic, nest UI one level deeper in
`components/` once there is) is an opinionated default — apply it automatically whenever a user
asks for a component/folder reorganization without specifying a different target structure. If a
user explicitly asks for a different layout, follow their explicit instruction instead; don't
silently re-apply this default over an explicit ask.

### Verifying the move

This nesting rule is most often violated mid-refactor: a component folder gains business-logic
files (a slice, sagas, an api/schemas/types split) and the UI pieces should drop one level into
`components/`, but it's easy to update the new files' *contents* and imports without actually
relocating the UI files themselves — leaving the component `.tsx`, its styles, and its test
sitting at the folder root alongside the new business-logic files.

A task that adds the first business-logic file to a previously-flat component folder, or removes
the last one from a nested folder, is **not complete** until a directory listing of that exact
folder (`list_dir`/`ls`) has been run and its output compared, in the same turn, against the
shape in the example above (or the flat shape, if no business-logic files remain) — not from
memory of what the target should look like. Running the listing is part of the task's
done-criteria, the same way `npm run lint`/`npm run test` are — a task isn't done without it, even
if tests pass and the type-checker is clean, since neither validates folder shape and both stay
green even when the UI files are left un-nested. Confirm no stale duplicate files were left behind
at the old path when files were moved.

`npm run lint:component-folder-shape` runs a machine check for this exact shape (a UI file and a
business-logic file sharing a folder with no `components/` subfolder) — see AGENTS.md's
enforcement summary — but it's a standalone script, not part of `npm run lint`: run it yourself
after this kind of change rather than relying on it to surface the issue later, and don't treat it
as a substitute for running the listing yourself in the same turn.
