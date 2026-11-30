@AGENTS.md

## Claude Code notes

- Project rules live in `AGENTS.md` (imported above) so Codex and Copilot share them. Put new rules there, not here; keep this file for Claude-Code-only notes.
- Read the matching `docs/agents/*.md` file before editing that area — those are not auto-loaded.
- Project skills: `.claude/skills/` (`designlang`, `ui-ux-pro-max`). Use `designlang` when styling UI.
- Hooks in `.claude/settings.json` (idle-trigger / cancel-trigger) only run on macOS — they no-op in cloud sessions and CI.
- Verify with `npm test` while iterating; run `npm run check` before proposing a commit.
