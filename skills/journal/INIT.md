# Start a journal

Create a journal for one subject and wire the app so later sessions jot findings without stopping the real work.

## Steps

1. **Read the call.** Take the subject and any path, qualities, extra fields, cadence, git, or hooks the user already named. Fill only the gaps.

2. **Confirm the tracking set.** Say: we'll track ease of use, impact, reliability, onboarding, and documentation. Ask whether that is fine, or whether they want to add, drop, or rename anything. Add extra fields only if they ask.

3. **Ask remaining setup questions**, skipping any the call already answered:
   - Path. Default `journals/<subject-slug>/`.
   - Track this journal in git? If no, add the journal path to `.gitignore`.
   - Install light Cursor hooks? If yes, run `scripts/install-hooks.mjs`.
   - Log cadence: `weekly` (default, ISO week files), `daily`, or `single` (`logs/log.md`).

4. **Create the journal folder** if `journal.md` is missing:
   - Copy `assets/journal-template.md` to `<journal>/journal.md` and fill the placeholders, including the chosen cadence, qualities, and extra fields.
   - Copy `assets/pending-template.md` to `<journal>/pending.md` and fill `{{SUBJECT}}`.
   - Create `logs/` and `reports/`.
   - If `journal.md` already exists, leave the journal in place and say so.

5. **Keep scratch files local.** Ensure `.gitignore` contains:
   - `<journal>/pending.md`
   - `journals/.hook-state.json`
   - `journals/.index.json` may stay tracked so hooks can find custom paths; pending stays ignored.

6. **Register the journal** in `journals/.index.json`:
   ```json
   { "journals": ["journals/react"] }
   ```
   Append the path if it is not already listed. Create the file if needed.

7. **Wire agent docs** so later sessions jot findings:
   - Check `AGENTS.md`, `CLAUDE.md`, `.cursor/rules/*.mdc`, `.cursor/rules/*.md`, `.github/copilot-instructions.md`.
   - Append `assets/agents-section.md` unless the file already mentions `pending.md` for this journal. If a `## Journal` section exists, update it in place and list every active journal path.
   - If none of those files exist, create `AGENTS.md` with that section.

8. **Install hooks when asked.** From the app root:
   ```sh
   node <skill-dir>/scripts/install-hooks.mjs <skill-dir> .
   ```
   Merge with existing `.cursor/hooks.json`. Hooks copy pending notes; they do not replace agent jotting.

9. **Report what changed.** List created or updated files. Say findings go to `pending.md`, and a report can be requested once logs have entries.
