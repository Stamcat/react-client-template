---
name: styling
description: 'Emotion (@emotion/styled + @emotion/react) styling, responsive design, and shared UI component conventions for the app standards. Use when writing or reviewing styles, layout, or markup anywhere in the repo.'
---

# App Standards Styling

Applies to application code across the repo.

## Emotion

- Styling uses Emotion: `@emotion/styled` for reusable styled elements/components, and
  `@emotion/react`'s `css` prop/`css` helper for one-off or dynamic styling that doesn't warrant
  its own component.
- `styled-components` is not supported — this project already uses Emotion as its CSS-in-JS
  solution; don't introduce `styled-components` alongside it, and migrate any `styled-components`
  usage encountered in this codebase to Emotion.
- Prefer semantic HTML5 elements as the base for `styled(...)` calls (`styled.section`,
  `styled.nav`, `styled.article`) over `styled.div`/`styled.span` where one fits the content's
  role.
- Co-locate a component's styled definitions in a `<ComponentName>.styles.ts` file next to the
  component, exporting named `styled` components (`export const Card = styled.div\`...\`;`) for
  import into `<ComponentName>.tsx` — don't inline large `styled(...)` definitions directly in the
  component file.
- Name styled components for what they represent in that component's markup (`Card`, `CardHeader`,
  `CardTitle`), not generically (`Wrapper`, `Container`) once more than one wrapper exists in the
  same file.

## Don't reach for the `css` prop as a default

- Prefer a named `styled(...)` component over the `css` prop for anything rendered more than
  once, or that has its own semantic identity in the markup. Reserve the `css` prop for genuinely
  one-off, dynamic adjustments (e.g. a color interpolated from a prop) that don't warrant a whole
  styled component.
- Don't declare a `styled(...)` wrapper for every element purely to apply one or two trivial
  declarations with no dynamic behavior — a plain element with a `css` prop (or a shared
  theme-level style) is lighter weight for that case.

## Prefer a shared UI component library

- Before writing any custom markup or styles for a UI element (buttons, inputs, selects, badges,
  loaders, modals, tooltips, pagination, etc.), check whether the project's shared/design-system
  component library already exports an equivalent component. Use it instead of a bespoke
  `styled(...)`/hand-rolled styles — this applies even for small, seemingly trivial elements like
  a single action button.
- Only build custom markup/styles for the parts a shared component doesn't cover (e.g. positioning
  it within a layout, or a piece of UI the library genuinely has no component for).
- When a common shared component needs project-specific styling, extend it via Emotion's
  `ThemeProvider`/theme object rather than wrapping it in an ad hoc `styled(SharedComponent)`
  override inside the local component folder.
- If this project has no shared component library yet, note that decision here once one is
  adopted (package name, import pattern) so this skill stays accurate.

## Responsive design

- Mobile-first: write the base (unwrapped) styles for mobile, then layer on `tablet`/`desktop`/etc.
  overrides via the theme's breakpoint helpers inside the `styled(...)` template literal. Don't
  build a mobile layout on top of desktop-first styles.
- Don't duplicate DOM elements/components to handle different breakpoints when a breakpoint-scoped
  style on the existing styled component will do the job.
- Prefer the theme's shared breakpoint values (`theme.breakpoints.tablet`, etc.) over hand-rolled,
  repeated pixel values inside individual `styled(...)` definitions.

## Enforcement

Preferring named `styled(...)` components over the `css` prop as a default, and mobile-first
responsive styling, aren't machine-enforced — check for them in review.
