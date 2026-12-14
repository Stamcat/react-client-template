---
name: state-management
description: 'Redux Toolkit + redux-thunk (createAsyncThunk) conventions for the app standards — colocated slice.ts/thunks.ts, wiring into src/utils/redux/store.ts. Use when adding or reviewing state management anywhere in the repo.'
---

# App Standards State Management

Applies to application code across the repo.

## Redux + redux-thunk

- Application code uses **Redux Toolkit + `createAsyncThunk`** (redux-thunk) for state management
  and async side effects.
- Neither the Context API (`useContext`/`createContext`) nor sagas (`redux-saga`) — nor other
  patterns like component composition or state-managed custom hooks — are used out of the box, and
  none is encouraged: don't introduce any of them unprompted. All remain available if a developer
  explicitly decides to use that pattern for a given area.
- Once a developer has explicitly opted into one of these alternatives for an area, keep following
  that choice for new work in that area — don't revert it back to Redux unprompted.

## Redux structure

- Colocate a component's `slice.ts` and `thunks.ts` (plus `selectors.ts`/`types.ts` as needed)
  inside the top-level component folder that owns that state. `thunks.ts` holds that component's
  `createAsyncThunk` definitions — there is no `sagas.ts`.
- Wire the reducer into `src/utils/redux/store.ts` — the store is constructed directly in that
  file, with no separate `src/redux/index.ts` barrel. A barrel file here would exist only to
  re-export `store`/`RootState`/`AppDispatch` from the module that already defines them, which adds
  an import hop without adding meaning (see
  [component-architecture](../component-architecture/SKILL.md) for the general barrel-export
  guidance).

## `thunks.ts` holds the async action creators

- Define async side effects (API calls, etc.) with `createAsyncThunk` in `thunks.ts`, named in the
  present/imperative tense for what they request (`loadClientProfile`, `loadClientScores`) — the
  same naming convention a saga-dispatched action would use, since the thunk itself represents the
  request, not its outcome:

```ts
// thunks.ts
export const loadClientProfile = createAsyncThunk(
    "clientProfile/load",
    async (clientId: string) => {
        return await fetchClientProfile(clientId);
    },
);
```

- Don't inline a `createAsyncThunk` call directly inside `slice.ts` — keep the async definitions in
  `thunks.ts` and only reference them from `slice.ts`'s `extraReducers`, so `slice.ts` stays
  focused on reducer/state shape and `thunks.ts` stays focused on the async work itself.

## `slice.ts` exports the slice, not its individual pieces

`slice.ts` exports `createSlice`'s return value destructured directly, not re-exported
intermediate constants for the reducer/actions, and handles a thunk's lifecycle via
`extraReducers`:

```ts
// slice.ts
import { loadClientProfile } from "./thunks";

export const { actions, reducer, name } = createSlice({
    name: "clientProfile",
    initialState,
    reducers: {
        clearClientProfile: (state) => {
            state.data = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(loadClientProfile.pending, (state) => {
                state.loading = true;
            })
            .addCase(loadClientProfile.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(loadClientProfile.rejected, (state) => {
                state.loading = false;
                state.error = true;
            });
    },
});
```

Don't assign the `createSlice` result to a local variable first and re-export its `.actions` and
`.reducer` as separate named exports. Consumers import `actions`/`reducer` from the slice module
(aliasing on import where a name collision requires it) rather than each action/reducer getting its
own top-level export.

## `distillers.ts` vs `selectors.ts`

- `distillers.ts` (optional) holds **simple selectors only** — plain state reads (e.g. `(state) =>
  state.feature.items`). No data manipulation (sorting, filtering, formatting, derivation) and no
  memoization of any kind.
- `selectors.ts` is where data manipulation for a UI component lives — sorting, filtering,
  formatting, or otherwise reshaping redux values before a component consumes them. These
  generally (not a hard rule) use `createSelector` for memoization.
- Fallback/default values (empty strings, `0`, derived display strings) belong in a `selectors.ts`
  selector, not in the component. If a component is doing `profile?.field ?? ""` or similar
  null/nullish coalescing to make a value presentable, write or extend a selector that returns the
  already-defaulted shape instead. The goal is a presentation layer that destructures plain values
  with no coalescing or conditional fallback logic of its own.
- Treat a multi-branch ternary chain or any "derived state" block spanning more than a couple of
  lines in a component as a signal to move it into a memoized `selectors.ts` selector (via
  `createSelector`), reading from `distillers.ts` for the raw state. The component should call
  `useSelector(getSomething)` and destructure the result, not compute it inline.

## Dispatching a thunk from a component

- A component dispatches a thunk the same way it dispatches a plain action:
  `dispatch(loadClientProfile(clientId))`. Guard a one-time-on-mount dispatch with a `useRef`
  boolean (see [component-architecture](../component-architecture/SKILL.md)'s mount-effect guard)
  exactly as it would for any other dispatch-on-mount pattern.
- Don't `await`/`.then()` a dispatched thunk inside a component to drive UI state — read the
  thunk's `pending`/`fulfilled`/`rejected` lifecycle back out of the slice's `loading`/`error`
  state via a selector instead, so the component stays a pure consumer of the store.

## Shared state between sibling components

When one component's action (e.g. a toggle button in `Header`) controls another component's
state (e.g. `SideNav`'s expanded/collapsed condition), colocate `slice.ts`/`distillers.ts` in the
component that the state *describes*, not in a shared parent/ancestor. Don't lift state to the
nearest common ancestor just because multiple components read or dispatch it — `App` should not
accumulate state belonging to its children.

## Enforcement

Treating Context/sagas/composition/state-managed hooks as opt-in rather than banned isn't
machine-enforced — check for it in review.
