---
name: styling
description: 'Styling, responsive design, and shared UI component conventions for the app standards — no styling approach wired in yet (bring your own). Use when writing or reviewing styles, layout, or markup anywhere in the repo.'
---

# App Standards Styling

Applies to application code across the repo.

## No styling approach chosen yet

- This project started with no styling approach wired in — plain markup, no stylesheet
  convention. Pick one (SCSS Modules, CSS Modules, Tailwind CSS, or Emotion) and swap this skill
  for the matching variant once that choice is made, so future contributors see concrete,
  per-approach guidance instead of this placeholder.
- `styled-components` is not supported and is discouraged — if a CSS-in-JS approach is wanted, use
  Emotion (`@emotion/styled` paired with `@emotion/react`) instead.
- Once an approach is picked for an area, keep following it for new work there — don't mix
  approaches within the same component tree without a deliberate migration.
- Prefer semantic HTML5 elements (`section`, `article`, `nav`, `header`, `footer`, `aside`, etc.)
  over generic `div`/`span` where one fits the content's role, regardless of which styling
  approach eventually gets picked.

## Don't declare a class for every element

- A `className` earns its place by doing one of: defining a layout/structural block, or
  disambiguating between sibling elements of the same tag that need different rules. If neither
  is true, don't add one — this holds regardless of which styling approach is eventually chosen.

## Prefer a shared UI component library

- Before writing any custom markup or CSS for a UI element (buttons, inputs, selects, badges,
  loaders, modals, tooltips, pagination, etc.), check whether the project's shared/design-system
  component library already exports an equivalent component. Use it instead of a bespoke
  `<button>`/`<div>`/hand-rolled styles — this applies even for small, seemingly trivial elements
  like a single action button.
- If this project has no shared component library yet, note that decision here once one is
  adopted (package name, import pattern) so this skill stays accurate.

## Responsive design

- Mobile-first: write the base (unwrapped) rules for mobile, then layer on `tablet`/`desktop`/etc.
  overrides via media queries. Don't build a mobile layout on top of desktop-first rules.
- Don't duplicate DOM elements/components to handle different breakpoints when a media query on
  the existing markup will do the job.

## Enforcement

None of the above is machine-enforced — check for it in review.
