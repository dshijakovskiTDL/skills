#!/usr/bin/env node
// Usage: node compare.mjs <journal-dir> <journal-dir> [...]
// Prints JSON with per-journal tallies and shared vs unique qualities.

import { parseJournalEntries, readJournalMeta, summarize } from './parse.mjs';

const dirs = process.argv.slice(2);
if (dirs.length < 2) {
  console.error('Usage: node compare.mjs <journal-dir> <journal-dir> [...]');
  process.exit(1);
}

const journals = dirs.map((dir) => {
  const meta = readJournalMeta(dir);
  if (!meta) {
    console.error(`No journal.md in ${dir}`);
    process.exit(1);
  }
  const entries = parseJournalEntries(dir);
  return {
    dir,
    subject: meta.subject,
    qualities: meta.qualities,
    extraFields: meta.extraFields,
    ...summarize(entries, meta.qualities),
    entries: entries.map(({ date, title, verdict, source, qualities }) => ({
      date,
      title,
      verdict,
      source,
      qualities,
    })),
  };
});

const qualitySets = journals.map((j) => new Set(j.qualities));
const sharedQualities = journals[0].qualities.filter((q) => qualitySets.every((set) => set.has(q)));
const uniqueQualities = Object.fromEntries(
  journals.map((j) => [j.subject, j.qualities.filter((q) => !sharedQualities.includes(q))]),
);

console.log(
  JSON.stringify(
    {
      schema: 1,
      generatedAt: new Date().toISOString(),
      sharedQualities,
      uniqueQualities,
      journals,
    },
    null,
    2,
  ),
);
