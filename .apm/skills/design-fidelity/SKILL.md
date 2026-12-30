---
name: design-fidelity
description: 'How to source and verify visual references (Figma or other design tools) before and after implementing UI that must match a design. Use whenever a task says "match the design/Figma/mockup", before writing any markup/styles derived from a design reference, and before marking such a task complete.'
---

# Design Fidelity

Applies whenever a task is to visually reproduce an existing design (Figma file, screenshot,
mockup) rather than build net-new UI from a verbal description alone.

## Why this exists

Agents can "see" a design two very different ways: as rendered pixels (an image) or as exported
code/text (a JSX dump, a list of class names, a prose description). Only the former is a reliable
source of truth for colors, icon choice, spacing, and layout. A paraphrased text description —
especially one that has passed through a conversation summary/compaction — degrades fast: icon
side (left vs. right), exact hex values, and badge positioning are exactly the kind of detail that
gets lost when a design gets described in prose instead of looked at directly.

## Required from the human, before starting

Ask for these if they're missing — don't guess or proceed on a verbal description alone:

- **A direct, fetchable locator**: a Figma file key + node ID (or share link), or an attached
  screenshot/image. "Match the Figma" with no link or file is not actionable.
- **Which exact frame/variant** applies — e.g. "desktop ≥1040px" vs. "mobile", or a specific state
  (hover, error, empty) — design files routinely contain multiple variants of the same component.
- **Design tokens that matter**, if the human already knows them (exact colors, spacing, which
  icon library/glyph) — this saves a lookup round-trip but is never a substitute for visual
  confirmation.
- **Explicit fidelity scope** — what must match pixel-for-pixel vs. what's intentionally
  out-of-scope (e.g. interactive behavior, animations, business logic wiring).
- **Which elements of the reference are in scope**, if the request names specific elements ("fix
  the search bar", "add the hamburger icon") rather than "match this screenshot." Don't assume
  either direction — ask the human to pick one:
  1. Review and match the full screenshot as-is (every visible element is in scope).
  2. Review only the named element(s) — build/fix those, and deliberately ignore everything else
     visible in the image.
  3. The named element(s) plus specific additional elements the human will list.
  The point is controlling how much of a reference image gets reviewed and re-verified per pass —
  not skipping verification of whatever ends up in scope. This also gives the agent explicit
  awareness of where the requested element sits on the full page/layout even when only that piece
  is being built, without spending review effort on unrelated regions of the same image.

## Required from the agent, every time

1. **Fetch a renderable visual before writing code that targets a design.** If a Figma MCP server
   is configured, use its screenshot/design-context tools to pull the actual node, then open the
   result with an image-viewing tool before implementing. Reading only a code/JSX export and
   inferring appearance from class names or variable names is not sufficient on its own.
2. **Never resume a visual task from a conversation summary alone.** Summaries preserve prose, not
   pixels. If a prior session's summary describes a design, treat that as a hint to re-fetch the
   primary source, not as ground truth to implement directly from.
3. **Build a written, enumerated checklist of every in-scope element before writing any code.**
   List each distinct visible item (icon, divider, text block, color, size, spacing) from the
   confirmed scope — see "Which elements of the reference are in scope" above — with its expected
   value, directly in your response. Do not call a file-edit tool for a design-matching change
   until this list exists. Having read this skill, or looked at the reference image, earlier in
   the conversation does not satisfy this for a new edit pass — rebuild the checklist fresh against
   the current scope every time, even within the same task.
4. **Close the loop with a post-implementation visual check, and gate completion on it.** After
   building, capture a screenshot of the running result and view it alongside the reference before
   declaring the task done. Passing lint/tests validates behavior and structure, never appearance —
   neither substitutes for this step. Do not describe a design-matching task as complete until you
   have explicitly marked each checklist item from step 3 as confirmed or failed against that
   screenshot; call out any item you couldn't verify rather than presenting it as matching.
5. **Record the locator, not just the outcome.** Once a design source is confirmed (file key, node
   ID, and which variant), note it in repo memory so a future session has a stable anchor to
   re-fetch from instead of reconstructing it from prose.

## Figma Make files (`figma.com/make/...` URLs)

A Figma Make URL's file key is a different artifact type than a regular Figma "Design" file — it's
an exported code prototype, not a node tree. Tools that operate on the node tree (e.g.
`get_metadata`, `get_variable_defs`) hard-reject Make files with an explicit "not supported for
Make files" error. Don't call `get_metadata` first to map out the frame the way you would for a
Design file — it will always fail on a Make link.

For a Make URL, skip straight to `get_design_context`, which *is* supported for Make files: it
returns a list of `mcp-resource://...` links to the exported source files (`App.tsx`, component
files, assets) instead of a node tree. Read those resource links directly with the file-reading
tool to get the actual implementation reference — that source code is the design reference for a
Make file, there's no separate node/variable layer to query.

`get_design_context` can fail with a 400 "image media type" error (server tags a JPEG payload as
image/png, rejected by the model API) when it tries to return an inline screenshot alongside the
`mcp-resource://` source links. Treat this as a known, tool-side failure — don't retry the same
call expecting it to self-resolve. Workaround: skip the inline image entirely and read the
returned `mcp-resource://...` source file links directly with the file-reading tool; that source
code is sufficient as the design reference for Make files and doesn't depend on the broken image
payload.

## If a configured Figma MCP tool call fails

A failing call (auth error, timeout, bad node ID, server error) is a different situation from "no
tool configured" above — don't treat it the same way by silently falling back to a code/prose
description. Diagnosing the failure is the default path, not an optional extra:

1. **Investigate why the call failed first** — check the actual error (auth/token expired, wrong
   file key or node ID, server not running, network/proxy issue, permissions) before concluding
   the tool just "doesn't work." Most failures are a specific, fixable cause, not a dead end.
2. **Surface the failure and the diagnosis to the user before working around it.** State what
   failed, what you found investigating it, and explicitly offer to keep digging — don't quietly
   pivot to a workaround.
3. **Let the user choose to skip diagnosis and move on**, but only after you've told them plainly
   that doing so will severely degrade output quality (reconstructing from prose/code instead of
   verified pixels, per "If no design-fetching tool is available" below). Proceeding on an
   unresolved connection failure without that warning is not acceptable.

## If no design-fetching tool is available

If there's no Figma MCP server (or equivalent) configured in this environment, and the human
hasn't attached a usable screenshot/image either, **stop and warn before implementing**:

- State plainly that without a live design-fetching tool, any UI you produce is reconstructed from
  prose/code descriptions only, not verified pixels — fine detail (exact colors, icon identity,
  spacing, left/right placement) is likely to be wrong, and visual review will be required.
- Ask the human to do one of:
  - Attach a screenshot or exported image of the design directly in the conversation, or
  - Enable a design MCP server (e.g. install/configure the Figma MCP server integration in the
    editor's MCP settings) so design nodes can be fetched and rendered directly, or
  - Share a Figma file/node link and accept that implementation will proceed from Figma's
    exported structure/code only, with reduced visual fidelity guarantees, until a screenshot or
    MCP tool is available.
- Do not silently proceed and present the result as "matching the design" when no visual
  verification was possible — call out explicitly which details are unverified guesses.
