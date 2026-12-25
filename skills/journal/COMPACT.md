# Compact a journal

Tighten the journal named in the `/journal` call: merge, dedupe, and drop stale findings.

## Steps

1. **Find the journal.** Use the path or subject in the call. If several journals exist and the subject is unclear, ask which one.

2. **Flush the scratch pad.**
   ```sh
   node <skill-dir>/scripts/flush.mjs <journal-dir> --force
   ```
   If the logs have no entries, say there is nothing to compact and stop.

3. **Build a slim inventory.**
   ```sh
   node <skill-dir>/scripts/compact-index.mjs <journal-dir>
   ```
   Use that list to spot candidates. Open the full entries only for those candidates.

4. **Check the subject's current version** when the repo records one (`package.json`, lockfile, toolchain file, or the user's note). Use it to judge stale findings.

5. **Propose changes**, grouped as:
   - **Merge**: several entries about the same problem or decision. Propose one entry that keeps the dates, the lasting outcome, and the strongest quote.
   - **Duplicate**: the same finding logged twice. Keep the clearer entry.
   - **Stale**: a bug, workaround, docs miss, or limitation that a later version, fix, or decision has overtaken. Propose dropping it.
   Leave distinct findings alone, even when they share a theme.

6. **Show the proposal and wait for confirmation.** Write nothing until the user confirms, edits, or drops items.

7. **Overwrite the logs.** Rewrite `<journal>/logs/*.md` from the confirmed compacted set, keeping each surviving entry in the log period of its date. Drop merged leftovers, duplicates, and stale entries. The previous log text is gone; the compacted logs are the journal.

8. **Summarize** how many entries merged, dropped as duplicates, or dropped as stale. Reports and compare read the compacted logs.
