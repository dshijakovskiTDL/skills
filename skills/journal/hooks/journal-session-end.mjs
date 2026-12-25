#!/usr/bin/env node
import { flushJournal, listJournalDirs, readStdin } from './journal-hook-lib.mjs';

await readStdin();
for (const dir of listJournalDirs()) flushJournal(dir, true);
process.stdout.write('{}\n');
