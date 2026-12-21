# `mwg-journal report`

Generate a dated, self-contained HTML presentation from `docs/modern-web-guidance/log.md`, comparing against the previous report when one exists.

## Steps

1. **Verify the log exists** at `docs/modern-web-guidance/log.md`. If it is missing, tell the user to run `/mwg-journal init` first and stop.

2. **Choose the report filename**:
   - Default: `docs/modern-web-guidance/reports/YYYY-MM-DD.html` with today's local date (e.g. `2026-12-21.html`).
   - If any report for today already exists (`YYYY-MM-DD.html` or `YYYY-MM-DD-<suffix>.html`), list them and ask the user to either:
     - **overwrite** one of them (remember its filename for step 3), or
     - **add a suffix** they choose, written as lowercase letters, digits and hyphens (e.g. `afternoon` → `2026-12-21-afternoon.html`). Propose one if they have no preference, and confirm it does not collide with an existing file.

3. **Tally the log and previous report**:
   Run `scripts/tally.mjs` from this skill's folder (the folder containing this skill's `SKILL.md`): `.agents/skills/mwg-journal/` when installed in the app, or `~/.agents/skills/mwg-journal/` when installed globally. From the app's repo root:
   ```sh
   node .agents/skills/mwg-journal/scripts/tally.mjs docs/modern-web-guidance/log.md docs/modern-web-guidance/reports
   ```
   When overwriting, append the filename being overwritten (e.g. `2026-12-21.html`) so the delta compares against the report before it.

   Use the JSON output (`report`, `previous`, `delta`) as the source of truth for all counts, percentages, top guides, and changes since the previous report. Do not hand-count entries.
   - If `report.totals.entries === 0`, tell the user the log has no entries yet and stop.

4. **Resolve the presentation style**:
   Check `docs/modern-web-guidance/report-template.html` and the `## Report style` section of `docs/modern-web-guidance/log.md`.
   - **If the user passed style notes** after `/mwg-journal report` (e.g. "minimal editorial look" or "match our app's brand palette"), use those style notes. Ask whether to save this as the new default style for future reports or use it once.
   - **Else if `docs/modern-web-guidance/report-template.html` exists**, reuse it so reports stay visually identical across the timeline.
   - **Else (first report, no style notes passed)**, ask the user:
     - Use the built-in generic report template (`assets/report-template.html`), or
     - Customize the look (e.g., match the app's palette/typography, editorial, dark-only, slides, etc.).
   - Save the chosen base template to `docs/modern-web-guidance/report-template.html` and record a short description of the chosen style under `## Report style` in `docs/modern-web-guidance/log.md` (unless the user asked for a one-off style).

5. **Read the log entries** in `docs/modern-web-guidance/log.md` to synthesize the qualitative sections:
   - **Overview**: app name, date range, total consultations, headline KPIs.
   - **Since last report** (include whenever `delta` is non-null): link to the previous report file, count of new entries, verdict-rate shifts, guides newly entering the top list, and key new takeaways.
   - **By the numbers**: verdict breakdown (`helped`, `neutral`, `miss`, `misleading`), "Would I have done this anyway?" breakdown, and most-used guides bar chart.
   - **Where it shines**: concrete wins with short verbatim quotes from the log.
   - **Where it struggles**: blind spots, framework friction, misses, and CLI reliability issues.
   - **Misleading / staleness risks** (if any `misleading` entries exist; omit or note zero if none).
   - **Usage playbook**: do / cross-check / skip matrix and operating rules grounded in this app's log.
   - **Bottom line**: honest verdict based on the numbers.

6. **Write the HTML report**:
   - Write it to the filename chosen in step 2, filling every `{{PLACEHOLDER}}` in the template. Slots that take HTML have a commented markup example next to them in `assets/report-template.html`; follow it so reports stay consistent.
   - Include the report date and local time (`YYYY-MM-DD HH:mm`) visibly in the header/sidebar metadata.
   - On the first report (`delta` is null), remove the `#delta` nav item and section, and renumber the remaining nav items and section kickers so they run 01–07 without a gap.
   - Embed the `report` object from `tally.mjs` verbatim inside:
     ```html
     <script type="application/json" id="mwg-report-data">
     { ... }
     </script>
     ```
     This is what the next `/mwg-journal report` reads to compute `delta`.

7. **Update the log's `## Reports` index**:
   Add a bullet at the top of `## Reports` in `docs/modern-web-guidance/log.md` (when overwriting, replace that report's existing bullet instead):
   `- YYYY-MM-DD HH:mm — [reports/<filename>](reports/<filename>) (N entries · X% helped)`

8. **Summarize**: give the user the report file path, the headline numbers, and (if applicable) the delta since the previous report.
