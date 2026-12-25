# Compare journals

Write a decision brief across two or more journals. The reader is choosing or learning how to use tools. Numbers support the judgment.

## Steps

1. **Resolve journal paths.** Accept subjects in this repo, paths under `journals/`, and paths in other local repos. Flush each journal first:
   ```sh
   node <skill-dir>/scripts/flush.mjs <journal-dir> --force
   ```
   Need at least two journals with entries.

2. **Tally.**
   ```sh
   node <skill-dir>/scripts/compare.mjs <journal-dir> <journal-dir> [...]
   ```
   Use the JSON for counts, shared qualities, unique qualities, and averages.

3. **Read every journal's logs.** Build the brief from findings and quotes:
   - **Decision**: what these journals can actually inform.
   - **Timeline**: how hard or easy each subject was over the weeks.
   - **Lookup & docs**: how hard it was to find a trustworthy answer.
   - **Onboarding**: what a new person would hit.
   - **Reliability**: bugs, surprises, workarounds.
   - **Impact**: what each subject changed in the work.
   - **Cost**: only when a journal recorded price, license, or paid tiers. Otherwise say cost was not tracked.
   - **By the numbers**: shared quality averages and verdict counts. Call out qualities tracked in only one journal.
   - **Bottom line**: what the evidence supports, where it is thin, what is still unknown. Weigh reconstructed entries as thinner evidence.

4. **Write placeholders** to a temp JSON file. Follow [MARKUP.md](MARKUP.md) for HTML slots. Put the compare JSON in `REPORT_DATA_JSON`.

5. **Fill the HTML** to `journals/comparisons/YYYY-MM-DD.html`, or a path the user names.
   - If a compare report for today already exists, list them and ask to overwrite one or add a lowercase suffix (`afternoon` → `YYYY-MM-DD-afternoon.html`).
   ```sh
   node <skill-dir>/scripts/fill-html.mjs compare <placeholders.json> <out.html>
   ```

6. **Summarize** the path and the bottom line.
