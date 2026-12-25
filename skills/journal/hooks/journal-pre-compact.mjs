#!/usr/bin/env node
import { flushJournal, listJournalDirs, readState, readStdin, totalPending, writeState } from './journal-hook-lib.mjs';

await readStdin();
for (const dir of listJournalDirs()) flushJournal(dir, true);

const state = readState();
if (totalPending() === 0 && (state.notesSeen ?? 0) === 0 && !state.reminded) {
  state.reminded = true;
  writeState(state);
  process.stdout.write(
    JSON.stringify({
      user_message:
        'Journal: this long session has no findings yet. After compaction, jot any notable subject findings to the pending scratch pad.',
    }) + '\n',
  );
  process.exit(0);
}

writeState(state);
process.stdout.write('{}\n');
