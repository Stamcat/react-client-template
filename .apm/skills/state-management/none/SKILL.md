---
name: state-management
description: 'State management conventions for the app standards — no state-management library wired in yet (Context API, state-managed hooks, or component composition, your choice). Use when adding or reviewing state management anywhere in the repo.'
---

# App Standards State Management

Applies to application code across the repo.

## No state-management library chosen yet

- This project has no Redux (or other state-management library) wired in — state is managed via
  the Context API (`useContext`/`createContext`), state-managed custom hooks, and/or component
  composition, developer's choice per area.
- Once a developer settles on a consistent approach, swap this skill for a more specific variant
  (`redux-saga`, `redux-thunk`) if a store-based library is later adopted, or expand this doc with
  concrete conventions (where Context providers live, naming patterns for custom hooks) so it
  stays accurate instead of staying a placeholder.
- Don't introduce Redux unprompted just because it's a common default elsewhere — confirm with the
  user before adding a new state-management dependency.

## Colocate state with the component that owns it

- Keep a piece of state as close as possible to the component(s) that actually need it. Don't lift
  state to a shared ancestor (e.g. `App`) just because it's convenient — only lift it once two or
  more sibling components genuinely need to coordinate on the same value.
- When one component's action controls another component's state (e.g. a toggle button in
  `Header` controlling `SideNav`'s expanded/collapsed condition), colocate the state in the
  component it *describes* (`SideNav`), exposing a way for siblings to trigger it (a shared
  Context, a callback prop, or a custom hook) rather than hoisting the state itself upward.

## Shared state between sibling components

- A Context provider for genuinely cross-cutting state belongs as close to the subtree that needs
  it as possible — wrap only the components that read it, not the whole app, unless the state
  truly is app-wide (e.g. the active theme, the authenticated user).
- Prefer a custom hook (`useSideNav()`) as the public API for a Context's value over having
  consumers call `useContext(SideNavContext)` directly — this keeps the underlying mechanism
  swappable later without touching every consumer.

## Enforcement

None of the above is machine-enforced — check for it in review.
