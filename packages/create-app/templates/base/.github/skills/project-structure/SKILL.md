---
name: project-structure
description: 'Top-level src/ folder layout for the app standards — a single flat src/components/ tree (route-level components included) plus src/utils/ for cross-cutting singletons. Use when deciding where a new file belongs, or whether to add a new top-level folder.'
---

# App Standards Project Structure

Applies to application code across the repo.

## Top-level `src/` layout

`src/` holds exactly two kinds of top-level folders:

- `components/` — every component, including route-level ones. Routing is client-side
  (`react-router-dom`, see [routing](../routing/SKILL.md)), so a "page" is just a component like
  any other — there is no separate `pages/` or `features/` folder.
- `utils/` — cross-cutting singleton subsystems shared across multiple components (e.g.
  `utils/store.ts`, `utils/log/`). See
  [component-architecture](../component-architecture/SKILL.md)'s "single source of truth for a
  cross-cutting config decision" for what belongs here versus in a component.

Don't introduce a third top-level grouping (`features/`, `pages/`, `views/`, `modules/`) — a new
component is a new folder under `components/`, full stop.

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

Not machine-enforced — check for this in review.
