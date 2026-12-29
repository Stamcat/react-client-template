---
name: lint-formatting-determinism
description: 'Required deterministic-formatting checks for TS/TSX code before writing it — Prettier/ESLint rules are facts to look up and apply, not styles to infer, plus the mandatory post-edit lint pass for everything else. Use when writing or editing any .ts/.tsx file anywhere in the repo.'
---

# Deterministic Formatting & Lint Rules

Prettier and the project's ESLint config define rules that are deterministic facts about the
output, not stylistic judgment calls. Look up the actual values from this repo's own config before
writing code governed by them — don't carry over defaults or patterns remembered from other repos.

## Locate the config before writing

Before writing or editing any `.ts`/`.tsx` file in a repo you haven't already checked this
session, find and read:

- The Prettier config: `.prettierrc`, `.prettierrc.json`, `.prettierrc.js`, `prettier.config.*`,
  or a `"prettier"` key in `package.json`.
- The ESLint config: `eslint.config.js`/`.mjs`/`.cjs` (flat config) or `.eslintrc*` (legacy),
  including whichever shareable configs/plugins it `extends`.

If no Prettier config is found, Prettier's own defaults apply. If a shareable ESLint config is
extended (e.g. `eslint-config-airbnb`, a monorepo's internal config package), its rule defaults
apply even though they won't appear as literal text in this repo's config file — don't assume a
rule is absent just because it isn't spelled out locally.

## Apply before writing, not after

From the config found above, resolve these before writing the corresponding construct — do not
draft first and rely on a later lint pass to catch violations:

- **Quote style** (`singleQuote`) — which quote character string literals use.
- **Trailing commas** (`trailingComma`) — whether multiline lists/objects/args get a trailing
  comma.
- **JSX bracket placement** (`bracketSameLine`) — whether a multi-line JSX element's closing `>`
  stays on the last prop's line or drops to its own line.
- **Arrow param parens** (`arrowParens`) — whether a single arrow-function param is parenthesized.
- **Brace/single-statement formatting** — Prettier always expands a braced block
  (`if (cond) { ... }`) onto multiple lines regardless of how short the body is; an unbraced
  single-statement body (`if (cond) return;`) can stay on one line if it fits the configured
  `printWidth`. Never write a braced body on the same line as its condition — that combination is
  always wrong under Prettier.
- **`consistent-return`** (if enabled in the resolved ESLint config) — within a single function,
  every `return` must either all carry a value or all be bare. This applies most often to effect
  callbacks with an early-exit guard before a cleanup-function return: the guard must return a
  value (e.g. `return undefined;`), not a bare `return;`, to match the later `return () => {...};`.

Treat this as read-before-write: consult the resolved values when about to write a guard clause, a
JSX closing tag, a quoted string, or an effect with an early return — don't pattern-match from
similar-looking code recalled from elsewhere.

## What this does not cover

Complex expression line-wrapping (long ternaries, chained calls, template literals near the
`printWidth` boundary) is governed by Prettier's internal doc-printing algorithm and isn't reliably
derivable by inspection, even with the config values in hand. For anything outside the
deterministic list above, the mandatory lint pass below is the source of truth, not a backstop for
skipping it.

## Mandatory lint pass

- Any edit to a file covered by this repo's lint tooling is not complete until the project's lint
  command (or a direct `eslint <changed files> --fix` equivalent) has been run against the changed
  files in the same turn and reports zero errors. Pre-existing warnings unrelated to the change are
  not blocking. This is part of writing the code, not a follow-up correction step — do not present
  a change as finished before this has run.
- Type-checking and test commands do not catch formatting or lint-rule violations; running them
  alone is not sufficient validation for a code edit.

Partially machine-enforced: the lint pass itself is run by tooling, but requiring it to run
*before* declaring a change finished is a process rule — check for it in review.
