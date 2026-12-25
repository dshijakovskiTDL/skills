#!/usr/bin/env node
import {
  flushJournal,
  listJournalDirs,
  readState,
  readStdin,
  totalPending,
  writeState,
} from './journal-hook-lib.mjs';

const input = await readStdin();
const journals = listJournalDirs();
const pendingBefore = totalPending();
for (const dir of journals) flushJournal(dir, false);

const state = readState();
state.turns = (state.turns ?? 0) + 1;
if (pendingBefore > 0) state.notesSeen = (state.notesSeen ?? 0) + pendingBefore;
const pending = totalPending();

const longSession = state.turns >= 8;
const missingNotes = pending === 0 && (state.notesSeen ?? 0) === 0;
if (
  input.status === 'completed' &&
  longSession &&
  missingNotes &&
  !state.reminded &&
  journals.length > 0
) {
  state.reminded = true;
  writeState(state);
  process.stdout.write(
    JSON.stringify({
      followup_message:
        'This was a long session and the journal scratch pad is empty. If a journaled subject changed a decision, caused friction, or failed a lookup, append compact findings to the pending file. Skip this if nothing notable happened.',
    }) + '\n',
  );
  process.exit(0);
}

writeState(state);
process.stdout.write('{}\n');
