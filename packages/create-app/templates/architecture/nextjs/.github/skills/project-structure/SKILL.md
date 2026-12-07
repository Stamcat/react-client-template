---
name: project-structure
description: 'Top-level src/ folder layout for the app standards — file-based routes under src/pages/** stay thin, with the real markup/logic in src/components/, plus src/utils/ for cross-cutting singletons. Use when deciding where a new file belongs, or whether to add a new top-level folder.'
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
  `utils/store.ts`, `utils/log/`). See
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

## Nesting

- Nest a child component folder inside its parent's folder only while that child is not reused
  anywhere outside the parent (component self-sufficiency, see
  [component-architecture](../component-architecture/SKILL.md)).
- The moment a second, unrelated parent needs that child, promote it to a sibling top-level folder
  under `components/` — don't leave other components reaching down into an unrelated component's
  folder to import it.

Not machine-enforced — check for this in review.
