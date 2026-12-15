---
name: styling
description: 'Tailwind CSS styling, responsive design, and shared UI component conventions for the app standards. Use when writing or reviewing styles, layout, or markup anywhere in the repo.'
---

# App Standards Styling

Applies to application code across the repo.

## Tailwind CSS

- Styling uses Tailwind CSS utility classes directly in markup.
- `styled-components` is not supported and is discouraged — if a CSS-in-JS need comes up (dynamic,
  per-instance styling that a utility class can't express), use Emotion
  (`@emotion/styled` + `@emotion/react`) instead, not `styled-components`.
- Prefer semantic HTML5 elements (`section`, `article`, `nav`, `header`, `footer`, `aside`, etc.)
  over generic `div`/`span` where one fits the content's role — Tailwind styles the element, it
  doesn't replace the need for correct semantics.

## Class extraction pattern

- Use the class extraction pattern: define reusable class names in a stylesheet under
  `@layer components` with `@apply` (see
  `packages/create-app/templates/styling/tailwind/vite/src/index.css` for the scaffolded example),
  and reference those named classes from markup instead of inlining long, repeated utility-class
  strings directly in JSX.
- Leave composition out of markup: once a className is composing more than one or two utilities
  into a layout/structural unit (flex/grid direction, spacing, borders, backgrounds, sizing
  combined together), extract it to a named `@apply` class in `@layer components` — regardless of
  whether it's reused elsewhere. The markup should read as structure, not a utility dump.
- A single, standalone modifier class applied in one place (e.g. `uppercase`, `italic`,
  `truncate`) can stay inline — it reads as a one-word annotation on the element, not a composed
  layout.
- Rule of thumb: if removing the className would require more than a glance to understand how the
  element is laid out, it belongs in a named class.
- Name extracted classes for what they represent (`.card`, `.card-header`), not for the utilities
  they expand to.

## Prefer a shared UI component library

- Before writing any custom markup or utility classes for a UI element (buttons, inputs, selects,
  badges, loaders, modals, tooltips, pagination, etc.), check whether the project's
  shared/design-system component library already exports an equivalent component. Use it instead
  of a bespoke `<button>`/`<div>`/hand-rolled utility combination — this applies even for small,
  seemingly trivial elements like a single action button.
- Only build custom markup/classes for the parts a shared component doesn't cover (e.g.
  positioning it within a layout, or a piece of UI the library genuinely has no component for).
- When a common shared component needs project-specific styling, extend it via Tailwind's `theme`
  configuration (`tailwind.config.ts`) rather than overriding its rendered classes locally.
- If this project has no shared component library yet, note that decision here once one is
  adopted (package name, import pattern) so this skill stays accurate.

## Responsive design

- Mobile-first: write unprefixed utility classes for the mobile layout, then layer on
  `sm:`/`md:`/`lg:`/`xl:` prefixed utilities for larger breakpoints. Don't build a mobile layout by
  starting from `lg:`-prefixed base styles and overriding down.
- Don't duplicate DOM elements/components to handle different breakpoints when responsive utility
  prefixes on the existing markup will do the job.
- Use the project's configured `theme.screens` breakpoints consistently rather than one-off
  arbitrary-value breakpoints (`min-[800px]:`) once a named breakpoint already covers the need.

## Enforcement

Discouraging `styled-components` in favor of Emotion and mobile-first responsive styling aren't
machine-enforced — check for them in review, same as the class extraction pattern.
