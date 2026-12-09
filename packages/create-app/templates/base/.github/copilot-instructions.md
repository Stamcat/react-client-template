# Copilot instructions — {{projectName}}

Canonical source: [`AGENTS.md`](../AGENTS.md) at the repo root. Read it for app standards, the
skills index, and the enforcement summary — do not duplicate its content here.

## Figma MCP tool usage

When working with Figma (figma.com URLs, design tokens, or design-to-code tasks), call Figma MCP
tools directly by their exact name (e.g. `mcp_figma_mcp_ser_whoami`,
`mcp_figma_mcp_ser_create_session`, `mcp_figma_mcp_ser_get_design_context`,
`mcp_figma_mcp_ser_get_variable_defs`) instead of routing through a tool-search/discovery step
first — that discovery step is a separate helper and isn't required once the exact name is known,
and its outages shouldn't block Figma MCP usage. This `mcp_figma_mcp_ser_*` prefix is specific to
VS Code + GitHub Copilot's naming scheme and will differ in other clients (Cursor, Claude Code,
etc.).
