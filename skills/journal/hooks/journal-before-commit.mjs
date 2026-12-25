#!/usr/bin/env node
import { flushJournal, listJournalDirs, readState, readStdin, totalPending } from './journal-hook-lib.mjs';

const input = await readStdin();
const command = String(input.command ?? '');
if (!/\bgit\s+commit\b/.test(command)) {
  process.stdout.write(JSON.stringify({ permission: 'allow' }) + '\n');
  process.exit(0);
}

for (const dir of listJournalDirs()) flushJournal(dir, true);

const state = readState();
if (listJournalDirs().length > 0 && totalPending() === 0 && (state.notesSeen ?? 0) === 0) {
  process.stdout.write(
    JSON.stringify({
      permission: 'allow',
      agent_message:
        'Journal: a commit is about to happen and no findings were recorded this session. If a journaled subject changed a decision, caused friction, or failed a lookup, append compact findings to pending.md before finishing.',
    }) + '\n',
  );
  process.exit(0);
}

process.stdout.write(JSON.stringify({ permission: 'allow' }) + '\n');
