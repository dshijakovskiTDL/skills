# `mwg-journal report`

Generate a dated, self-contained HTML presentation from `docs/modern-web-guidance/log.md`, comparing against the previous report when one exists.

## Steps

1. **Verify the log exists** at `docs/modern-web-guidance/log.md`. If it is missing, tell the user to run `/mwg-journal init` first and stop.

2. **Tally the log and previous report**:
   Run this skill's `scripts/tally.mjs` against the target app's log and reports folder:
   ```sh
   node <skill-dir>/scripts/tally.mjs docs/modern-web-guidance/log.md docs/modern-web-guidance/reports
   ```
   Use the JSON output (`report`, `previous`, `delta`) as the source of truth for all counts, percentages, top guides, and changes since the previous report. Do not hand-count entries.
   - If `report.totals.entries === 0`, tell the user the log has no entries yet and stop.

3. **Resolve the presentation style**:
   Check `docs/modern-web-guidance/report-template.html` and the `## Report style` section of `docs/modern-web-guidance/log.md`.
   - **If the user passed style notes** after `/mwg-journal report` (e.g. "minimal editorial look" or "match our app's brand palette"), use those style notes. Ask whether to save this as the new default style for future reports or use it once.
   - **Else if `docs/modern-web-guidance/report-template.html` exists**, reuse it so reports stay visually identical across the timeline.
   - **Else (first report, no style notes passed)**, ask the user:
     - Use the built-in generic report template (`assets/report-template.html`), or
     - Customize the look (e.g., match the app's palette/typography, editorial, dark-only, slides, etc.).
   - Save the chosen base template to `docs/modern-web-guidance/report-template.html` and record a short description of the chosen style under `## Report style` in `docs/modern-web-guidance/log.md` (unless the user asked for a one-off style).

4. **Read the log entries** in `docs/modern-web-guidance/log.md` to synthesize the qualitative sections:
   - **Overview**: app name, date range, total consultations, headline KPIs.
   - **Since last report** (include whenever `delta` is non-null): link to the previous report file, count of new entries, verdict-rate shifts, guides newly entering the top list, and key new takeaways.
   - **By the numbers**: verdict breakdown (`helped`, `neutral`, `miss`, `misleading`), "Would I have done this anyway?" breakdown, and most-used guides bar chart.
   - **Where it shines**: concrete wins with short verbatim quotes from the log.
   - **Where it struggles**: blind spots, framework friction, misses, and CLI reliability issues.
   - **Misleading / staleness risks** (if any `misleading` entries exist; omit or note zero if none).
   - **Usage playbook**: do / cross-check / skip matrix and operating rules grounded in this app's log.
   - **Bottom line**: honest verdict based on the numbers.

5. **Write the timestamped HTML report**:
   - Filename: `docs/modern-web-guidance/reports/YYYY-MM-DD-HHmm.html` using the current local date and 24-hour time (e.g. `2026-12-21-1545.html`). If that exact minute already exists, append `-2`, `-3`, etc.
   - Include the report date and timestamp visibly in the header/sidebar metadata.
   - Embed the `report` object from `tally.mjs` verbatim inside:
     ```html
     <script type="application/json" id="mwg-report-data">
     { ... }
     </script>
     ```
     This is what the next `/mwg-journal report` reads to compute `delta`.

6. **Update the log's `## Reports` index**:
   Add a bullet at the top of `## Reports` in `docs/modern-web-guidance/log.md`:
   `- YYYY-MM-DD HH:mm — [reports/YYYY-MM-DD-HHmm.html](reports/YYYY-MM-DD-HHmm.html) (N entries · X% helped)`

7. **Summarize**: give the user the report file path, the headline numbers, and (if applicable) the delta since the previous report.
