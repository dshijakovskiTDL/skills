# Catch up a journal

Reconstruct findings from history for the range in the `/journal` call.

## Steps

1. **Find the journal and the range.** Subject plus commits, branch, days, or feature. If the journal does not exist, start it first with [INIT.md](INIT.md).

2. **Gather evidence** for that range:
   - `git log` and diffs
   - commit messages and PR notes when present
   - chat history the environment can actually read
   Say which sources were available. Missing chat history is a gap, not a guess.

3. **Propose entries** in the format in `<journal>/journal.md`. Each proposed entry uses `**Source**: reconstructed from git/chat`. Keep only findings the evidence supports: a decision, friction, a failed lookup, a workaround. Live judgment that history cannot show stays out.

4. **Show the proposals and wait for confirmation.** Write nothing until the user confirms, edits, or drops entries.

5. **Write confirmed entries** to `<journal>/pending.md`, then flush:
   ```sh
   node <skill-dir>/scripts/flush.mjs <journal-dir> --force
   ```

6. **Summarize** how many entries landed and which sources they came from.
