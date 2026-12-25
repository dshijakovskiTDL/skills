#!/usr/bin/env node
import { listJournalDirs, readStdin, writeState } from './journal-hook-lib.mjs';

const input = await readStdin();
writeState({
  sessionId: input.session_id ?? null,
  turns: 0,
  reminded: false,
  notesSeen: 0,
  startedAt: Date.now(),
});

const journals = listJournalDirs();
if (journals.length === 0) {
  process.stdout.write('{}\n');
  process.exit(0);
}

const lines = journals.map((dir) => `- ${dir}/pending.md`).join('\n');
process.stdout.write(
  JSON.stringify({
    additional_context:
      `Journals are active. Jot compact findings to the pending scratch pad; leave durable logs closed.\n${lines}`,
  }) + '\n',
);
