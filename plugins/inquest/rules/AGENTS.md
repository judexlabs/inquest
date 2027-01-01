# Inquest MCP Rules

- When the UI being edited is open in Chrome and Inquest MCP tools are available, verify layout, overflow, occlusion, and contrast with `inquest_run` instead of guessing from code.
- When opening a target URL for inspection, use `inquest_open_tab` so it stays in the background inside the dedicated `Inquest` Tab Group without stealing user focus, and close only managed tabs with `inquest_close_tab` when done.
- Pass `showOverlay: false` when re-verifying after code edits unless the user explicitly asks to display overlays.
- When the user refers to a selected/pinned element or spacing on the page, call `inquest_probe_element` without `selector` first to read the live pinned Probe.
- Never attempt to steal tab focus on `TAB_NOT_ACTIVE`; ask the user to activate the tab (or enable Dedicated Background Window mode in Inquest Options `#mcp`), and clean up overlays or theme previews with `inquest_clear_overlay` / `inquest_restore_theme` when done.
- Never read, print, log, or commit the pairing token in `~/.inquest/mcp-bridge.json`, and do not edit `~/.gemini/config/config.json`.
