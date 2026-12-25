#!/usr/bin/env node
// Usage: node compact-index.mjs <journal-dir>
// Prints a slim inventory of log entries so compact can find merge, duplicate,
// and stale candidates without loading every full entry first.

import { parseJournalEntries, readJournalMeta } from './parse.mjs';

const journalDir = process.argv[2];
if (!journalDir) {
  console.error('Usage: node compact-index.mjs <journal-dir>');
  process.exit(1);
}

const meta = readJournalMeta(journalDir);
if (!meta) {
  console.error(`No journal.md in ${journalDir}`);
  process.exit(1);
}

const entries = parseJournalEntries(journalDir).map((entry, index) => ({
  index,
  file: entry.file,
  date: entry.date,
  title: entry.title,
  verdict: entry.verdict,
  source: entry.source,
  status: entry.status || 'active',
  happened: clip(entry.happened, 140),
  changed: clip(entry.changed, 140),
}));

console.log(
  JSON.stringify(
    {
      subject: meta.subject,
      entries: entries.length,
      inventory: entries,
    },
    null,
    2,
  ),
);

function clip(text, max) {
  const value = String(text ?? '').replace(/\s+/g, ' ').trim();
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}
