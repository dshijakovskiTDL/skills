#!/usr/bin/env node
// Usage: node flush.mjs <journal-dir> [--force]
// Appends pending.md into this period's log when the scratch pad hits the
// journal's flush threshold, or whenever --force is passed. Then clears pending.

import { existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { countPendingEntries, parseEntriesFromMarkdown, readJournalMeta } from './parse.mjs';
import { weeklyLogName } from './week.mjs';

const args = process.argv.slice(2);
const force = args.includes('--force');
const journalDir = args.find((arg) => arg !== '--force');

if (!journalDir) {
  console.error('Usage: node flush.mjs <journal-dir> [--force]');
  process.exit(1);
}

const meta = readJournalMeta(journalDir);
if (!meta) {
  console.error(`No journal.md in ${journalDir}`);
  process.exit(1);
}

const pendingPath = join(journalDir, 'pending.md');
const pendingCount = countPendingEntries(pendingPath);
if (pendingCount === 0) {
  console.log(JSON.stringify({ flushed: 0, reason: 'empty' }));
  process.exit(0);
}
if (!force && pendingCount < meta.flushThreshold) {
  console.log(JSON.stringify({ flushed: 0, reason: 'below-threshold', pendingCount, threshold: meta.flushThreshold }));
  process.exit(0);
}

const pending = readFileSync(pendingPath, 'utf8');
const entries = parseEntriesFromMarkdown(pending);
const logsDir = join(journalDir, 'logs');
mkdirSync(logsDir, { recursive: true });

const logName = logFileName(meta.cadence);
const logPath = join(logsDir, logName);
if (!existsSync(logPath)) {
  writeFileSync(
    logPath,
    `# ${meta.subject} journal — ${logName.replace(/\.md$/, '')}\n\n## Entries\n`,
  );
}

const block = pending
  .split(/^### /m)
  .slice(1)
  .map((chunk) => `### ${chunk.trim()}\n`)
  .join('\n');

appendFileSync(logPath, `\n${block.trim()}\n`);
writeFileSync(pendingPath, pendingTemplate(meta.subject));

console.log(JSON.stringify({ flushed: entries.length, log: logPath, pendingCount }));

function pendingTemplate(subject) {
  return `# ${subject} pending findings\n\nScratch pad. Append compact findings here. Leave durable logs closed.\n\n## Entries\n`;
}

function logFileName(cadence) {
  if (!cadence || cadence === 'weekly') return weeklyLogName();
  if (cadence === 'single') return 'log.md';
  if (cadence === 'daily') {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}.md`;
  }
  return weeklyLogName();
}
