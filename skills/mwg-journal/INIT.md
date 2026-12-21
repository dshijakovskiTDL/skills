# `mwg-journal init`

Initialize the `modern-web-guidance` usage log in the current app and wire its agent docs so future sessions consult `modern-web-guidance` and log every consultation.

## Steps

1. **Create the log** at `docs/modern-web-guidance/log.md`:
   - If it already exists, leave it untouched and note that it was kept.
   - Otherwise, copy `assets/log-template.md` from this skill's directory to `docs/modern-web-guidance/log.md`, replacing `{{APP_NAME}}` with the app's name (from `package.json`, `README.md`, or the repo directory name).

2. **Wire every existing agent doc** in the repo so agents working on the app know to consult `modern-web-guidance` and log consultations:
   - Check for existing files: `AGENTS.md`, `CLAUDE.md`, `.cursor/rules/*.mdc`, `.cursor/rules/*.md`, `.github/copilot-instructions.md`.
   - For each existing file, append the section from `assets/agents-section.md` (if it does not already reference `docs/modern-web-guidance/log.md`). If a file already has a `## UI work` section, update it in place instead of duplicating the heading.
   - If none of those files exist, create `AGENTS.md` at the repo root with the contents of `assets/agents-section.md`.

3. **Check whether `modern-web-guidance` is installed**:
   - Check `~/.agents/skills/modern-web-guidance/SKILL.md` and `.agents/skills/modern-web-guidance/SKILL.md`.
   - If neither exists, tell the user they can install it with:
     ```sh
     npx skills add GoogleChrome/modern-web-guidance
     ```

4. **Report what changed**: list every file created or updated, and remind the user they can run `/mwg-journal report` once they have entries in the log.
