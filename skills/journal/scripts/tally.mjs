#!/usr/bin/env node
// Usage: node tally.mjs <journal-dir> [reports-dir] [file-being-overwritten]
// Prints JSON: { report, previous, delta }.
// Reads every markdown log in <journal-dir>/logs.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseJournalEntries, readJournalMeta, summarize, VERDICTS } from './parse.mjs';

const [journalDir, reportsDirArg, replacing] = process.argv.slice(2);
if (!journalDir) {
  console.error('Usage: node tally.mjs <journal-dir> [reports-dir] [file-being-overwritten]');
  process.exit(1);
}

const meta = readJournalMeta(journalDir);
if (!meta) {
  console.error(`No journal.md in ${journalDir}`);
  process.exit(1);
}

const reportsDir = reportsDirArg || join(journalDir, 'reports');
const DATA_BLOCK = /<script type="application\/json" id="journal-report-data">([\s\S]*?)<\/script>/;
const REPORT_FILE = /^\d{4}-\d{2}-\d{2}(-[a-z0-9-]+)?\.html$/;

function latestReport(dir, skip) {
  if (!existsSync(dir)) return null;
  let latest = null;
  for (const file of readdirSync(dir)) {
    if (file === skip || !REPORT_FILE.test(file)) continue;
    const match = readFileSync(join(dir, file), 'utf8').match(DATA_BLOCK);
    if (!match) continue;
    let data;
    try {
      data = JSON.parse(match[1]);
    } catch {
      continue;
    }
    if (!latest || (data.generatedAt ?? '') > (latest.data.generatedAt ?? '')) latest = { file, data };
  }
  return latest;
}

const entries = parseJournalEntries(journalDir);
const report = {
  schema: 1,
  generatedAt: new Date().toISOString(),
  subject: meta.subject,
  qualities: meta.qualities,
  ...summarize(entries, meta.qualities),
  entries: entries.map(({ date, title, verdict, source }) => ({ date, title, verdict, source })),
};

const prev = latestReport(reportsDir, replacing);
let delta = null;
if (prev) {
  const key = (e) => `${e.date}|${e.title}`;
  const seen = new Set((prev.data.entries ?? []).map(key));
  const newEntries = report.entries.filter((e) => !seen.has(key(e)));
  delta = {
    previousFile: prev.file,
    previousGeneratedAt: prev.data.generatedAt,
    newEntries,
    newEntrySummary: summarize(
      entries.filter((e) => !seen.has(key(e))),
      meta.qualities,
    ),
    entriesChange: report.totals.entries - (prev.data.totals?.entries ?? 0),
    verdictRateChange: Object.fromEntries(
      VERDICTS.map((v) => [v, Math.round(((report.verdictRates[v] ?? 0) - (prev.data.verdictRates?.[v] ?? 0)) * 10) / 10]),
    ),
    qualityAverageChange: Object.fromEntries(
      meta.qualities.map((q) => {
        const now = report.qualityAverages[q];
        const before = prev.data.qualityAverages?.[q];
        if (now == null || before == null) return [q, null];
        return [q, Math.round((now - before) * 10) / 10];
      }),
    ),
  };
}

console.log(JSON.stringify({ report, previous: prev?.data ?? null, delta }, null, 2));
