#!/usr/bin/env node
// Usage: node tally.mjs <log.md> <reports-dir> [file-being-overwritten]
// Prints JSON: { report, previous, delta }.
// `report` is the data block the new report embeds; `previous` is the data block
// of the newest existing report (or null); `delta` compares the two.
// Pass the filename being overwritten so the delta compares against the report before it.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const [logPath, reportsDir, replacing] = process.argv.slice(2);
if (!logPath || !reportsDir) {
  console.error('Usage: node tally.mjs <log.md> <reports-dir> [file-being-overwritten]');
  process.exit(1);
}

const DATA_BLOCK = /<script type="application\/json" id="mwg-report-data">([\s\S]*?)<\/script>/;
const REPORT_FILE = /^\d{4}-\d{2}-\d{2}(-[a-z0-9-]+)?\.html$/;
const VERDICTS = ['helped', 'neutral', 'miss', 'misleading'];
const ANYWAY = ['partially', 'yes', 'no'];

function parseEntries(md) {
  const start = md.search(/^## Entries\s*$/m);
  const body = start === -1 ? md : md.slice(start);
  const end = body.slice(1).search(/^## /m);
  const section = end === -1 ? body : body.slice(0, end + 1);

  return section
    .split(/^### /m)
    .slice(1)
    .map((chunk) => {
      const [heading, ...lines] = chunk.split('\n');
      const match = heading.match(/^(\d{4}-\d{2}-\d{2})\s*[:\-–—]\s*(.+)$/);
      const field = (name) => {
        const line = lines.find((l) => l.startsWith(`- **${name}`));
        return line ? line.replace(/^- \*\*[^*]+\*\*:?\s*/, '').trim() : '';
      };
      const retrieved = parseRetrieved(field('Retrieved'));
      return {
        date: match ? match[1] : null,
        title: (match ? match[2] : heading).trim(),
        verdict: normalizeVerdict(field('Verdict')),
        anyway: normalizeAnyway(field('Would I have done this anyway?')),
        retrieved,
      };
    });
}

// Only the leading list counts: "`a`, `b`. `c` was not retrieved" or "none (matches were `d`)"
// mention guides that were not used.
function parseRetrieved(raw) {
  if (/^none\b/i.test(raw)) return [];
  const list = raw.split(/\.\s|\s\(/)[0];
  return [...list.matchAll(/`([^`]+)`/g)]
    .map((m) => m[1].trim())
    .filter((id) => /^[a-z0-9-]+$/.test(id));
}

function normalizeVerdict(raw) {
  const word = raw.toLowerCase().match(/[a-z]+/)?.[0] ?? '';
  return VERDICTS.includes(word) ? word : 'other';
}

function normalizeAnyway(raw) {
  const text = raw.toLowerCase();
  if (text.startsWith('partially')) return 'partially';
  if (text.startsWith('mostly yes') || text.startsWith('yes')) return 'yes';
  if (text.startsWith('mostly no') || text.startsWith('no')) return 'no';
  return 'other';
}

function count(entries, key, buckets) {
  const out = Object.fromEntries([...buckets, 'other'].map((b) => [b, 0]));
  for (const e of entries) out[e[key]] += 1;
  if (out.other === 0) delete out.other;
  return out;
}

const pct = (n, total) => (total ? Math.round((n / total) * 1000) / 10 : 0);

function summarize(entries) {
  const total = entries.length;
  const verdicts = count(entries, 'verdict', VERDICTS);
  const anyway = count(entries, 'anyway', ANYWAY);
  const guideCounts = {};
  for (const e of entries) for (const id of new Set(e.retrieved)) guideCounts[id] = (guideCounts[id] ?? 0) + 1;
  const dates = entries.map((e) => e.date).filter(Boolean).sort();
  return {
    totals: { entries: total, firstDate: dates[0] ?? null, lastDate: dates.at(-1) ?? null },
    verdicts,
    verdictRates: Object.fromEntries(Object.entries(verdicts).map(([k, n]) => [k, pct(n, total)])),
    anyway,
    anywayRates: Object.fromEntries(Object.entries(anyway).map(([k, n]) => [k, pct(n, total)])),
    topGuides: Object.entries(guideCounts)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 15),
  };
}

// Suffixes are user-chosen, so filenames do not sort by age; use the embedded generatedAt.
function latestReport(dir, replacing) {
  if (!existsSync(dir)) return null;
  let latest = null;
  for (const file of readdirSync(dir)) {
    if (file === replacing || !REPORT_FILE.test(file)) continue;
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

const entries = parseEntries(readFileSync(logPath, 'utf8'));
const report = {
  schema: 1,
  generatedAt: new Date().toISOString(),
  ...summarize(entries),
  entries: entries.map(({ date, title, verdict }) => ({ date, title, verdict })),
};

const prev = latestReport(reportsDir, replacing);
let delta = null;
if (prev) {
  const key = (e) => `${e.date}|${e.title}`;
  const seen = new Set((prev.data.entries ?? []).map(key));
  const newEntries = report.entries.filter((e) => !seen.has(key(e)));
  const prevGuides = new Set((prev.data.topGuides ?? []).map(([id]) => id));
  delta = {
    previousFile: prev.file,
    previousGeneratedAt: prev.data.generatedAt,
    newEntries,
    newEntrySummary: summarize(entries.filter((e) => !seen.has(key(e)))),
    entriesChange: report.totals.entries - (prev.data.totals?.entries ?? 0),
    verdictRateChange: Object.fromEntries(
      VERDICTS.map((v) => [v, Math.round(((report.verdictRates[v] ?? 0) - (prev.data.verdictRates?.[v] ?? 0)) * 10) / 10]),
    ),
    guidesEnteringTop: report.topGuides.map(([id]) => id).filter((id) => !prevGuides.has(id)),
  };
}

console.log(JSON.stringify({ report, previous: prev?.data ?? null, delta }, null, 2));
