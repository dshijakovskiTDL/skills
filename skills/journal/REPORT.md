# Journal report

Generate a dated HTML judgment report from one journal. Numbers support the story; the story is what the reader uses.

## Steps

1. **Find the journal.** Use the path or subject in the call. If several journals exist and the subject is unclear, ask which one.

2. **Flush the scratch pad.** From the app root:
   ```sh
   node <skill-dir>/scripts/flush.mjs <journal-dir> --force
   ```
   If every log and pending are empty, say there is nothing to report yet and stop.

3. **Choose the report filename** under `<journal>/reports/`:
   - Default: `YYYY-MM-DD.html` with today's local date.
   - If a report for today already exists, list them and ask to overwrite one or add a lowercase suffix (`afternoon` → `YYYY-MM-DD-afternoon.html`).

4. **Tally.**
   ```sh
   node <skill-dir>/scripts/tally.mjs <journal-dir> <journal-dir>/reports
   ```
   When overwriting, append the filename being overwritten. Use the JSON (`report`, `previous`, `delta`) as the source of truth for counts, rates, quality averages, and changes. If `report.totals.entries === 0`, stop.

5. **Read the logs** in `<journal>/logs/` and write judgment, with quotes:
   - **Overview**: subject, date range, headline.
   - **Since last report** when `delta` is non-null.
   - **By the numbers**: verdicts, without-it, quality averages. Support only.
   - **Where it shines**
   - **Where it struggles**: friction, misses, onboarding, docs.
   - **Hurt & risks**: `hurt` entries; if none, say so.
   - **Usage playbook**: do / cross-check / skip.
   - **Bottom line**: honest verdict. Weigh `Source: reconstructed` entries as thinner evidence.

6. **Write placeholders** to a temp JSON file. Follow [MARKUP.md](MARKUP.md) for HTML slots. Put `report` in `REPORT_DATA_JSON`. Use the local timestamp in `REPORT_TIMESTAMP`.

7. **Fill the HTML.**
   ```sh
   node <skill-dir>/scripts/fill-html.mjs report <placeholders.json> <journal-dir>/reports/<filename>
   ```
   On the first report (`delta` is null), add `--omit-delta`.

8. **Update `## Reports`** in `journal.md` with a top bullet:
   `- YYYY-MM-DD HH:mm — [reports/<filename>](reports/<filename>) (N entries)`

9. **Summarize** the path, headline, and delta when there is one.
