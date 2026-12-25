import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const VERDICTS = ['helped', 'neutral', 'miss', 'hurt'];
export const WITHOUT = ['partially', 'yes', 'no'];
export const DEFAULT_QUALITIES = [
  'Ease of use',
  'Impact',
  'Reliability',
  'Onboarding',
  'Documentation',
];

export function readJournalMeta(journalDir) {
  const path = join(journalDir, 'journal.md');
  if (!existsSync(path)) return null;
  const md = readFileSync(path, 'utf8');
  const field = (name) => {
    const match = md.match(new RegExp(`^- \\*\\*${name}\\*\\*:\\s*(.+)$`, 'm'));
    return match ? match[1].trim() : '';
  };
  const qualities = sectionList(md, 'Qualities');
  const extraFields = sectionList(md, 'Extra fields').filter((item) => !/^none$/i.test(item));
  return {
    path,
    md,
    subject: field('Subject') || journalDir,
    slug: field('Slug'),
    cadence: field('Cadence') || 'weekly',
    git: field('Git'),
    hooks: field('Hooks'),
    flushThreshold: Number(field('Flush threshold')) || 10,
    qualities: qualities.length ? qualities : DEFAULT_QUALITIES,
    extraFields,
  };
}

function sectionList(md, heading) {
  const start = md.search(new RegExp(`^## ${heading}\\s*$`, 'm'));
  if (start === -1) return [];
  const body = md.slice(start).split('\n').slice(1);
  const items = [];
  for (const line of body) {
    if (/^## /.test(line)) break;
    const item = line.match(/^- (.+)$/);
    if (item) items.push(item[1].replace(/^\*\*[^*]+\*\*:?\s*/, '').trim());
  }
  return items;
}

export function listLogFiles(journalDir) {
  const logsDir = join(journalDir, 'logs');
  if (!existsSync(logsDir)) return [];
  return readdirSync(logsDir)
    .filter((file) => file.endsWith('.md'))
    .sort()
    .map((file) => join(logsDir, file));
}

export function parseEntriesFromMarkdown(md) {
  const start = md.search(/^## Entries\s*$/m);
  const body = start === -1 ? md : md.slice(start);
  const end = body.slice(1).search(/^## /m);
  const section = end === -1 ? body : body.slice(0, end + 1);

  return section
    .split(/^### /m)
    .slice(1)
    .map((chunk) => parseEntry(chunk));
}

export function parseJournalEntries(journalDir) {
  return listLogFiles(journalDir).flatMap((file) =>
    parseEntriesFromMarkdown(readFileSync(file, 'utf8')).map((entry) => ({ ...entry, file })),
  );
}

export function countPendingEntries(pendingPath) {
  if (!existsSync(pendingPath)) return 0;
  return parseEntriesFromMarkdown(readFileSync(pendingPath, 'utf8')).length;
}

function parseEntry(chunk) {
  const [heading, ...lines] = chunk.split('\n');
  const match = heading.match(/^(\d{4}-\d{2}-\d{2})\s*[:\-–—]\s*(.+)$/);
  const field = (name) => {
    const line = lines.find((l) => l.startsWith(`- **${name}`));
    return line ? line.replace(/^- \*\*[^*]+\*\*:?\s*/, '').trim() : '';
  };
  return {
    date: match ? match[1] : null,
    title: (match ? match[2] : heading).trim(),
    context: field('Context'),
    happened: field('What happened'),
    changed: field('What it changed'),
    without: normalizeWithout(field('Without it')),
    qualities: parseQualities(field('Qualities')),
    verdict: normalizeVerdict(field('Verdict')),
    source: normalizeSource(field('Source')),
    status: field('Status') || 'active',
    extra: Object.fromEntries(
      lines
        .filter((l) => l.startsWith('- **') && !KNOWN_FIELDS.some((name) => l.startsWith(`- **${name}`)))
        .map((l) => {
          const m = l.match(/^- \*\*([^*]+)\*\*:?\s*(.*)$/);
          return m ? [m[1].trim(), m[2].trim()] : null;
        })
        .filter(Boolean),
    ),
  };
}

const KNOWN_FIELDS = [
  'Context',
  'What happened',
  'What it changed',
  'Without it',
  'Qualities',
  'Verdict',
  'Source',
  'Status',
];

function parseQualities(raw) {
  const scores = {};
  for (const part of raw.split(';')) {
    const match = part.trim().match(/^(.+?)\s+([1-5])\b/);
    if (match) scores[match[1].trim()] = Number(match[2]);
  }
  return scores;
}

function normalizeVerdict(raw) {
  const word = raw.toLowerCase().match(/[a-z]+/)?.[0] ?? '';
  return VERDICTS.includes(word) ? word : 'other';
}

function normalizeWithout(raw) {
  const text = raw.toLowerCase();
  if (text.startsWith('partially')) return 'partially';
  if (text.startsWith('mostly yes') || text.startsWith('yes')) return 'yes';
  if (text.startsWith('mostly no') || text.startsWith('no')) return 'no';
  return 'other';
}

function normalizeSource(raw) {
  return /reconstruct/i.test(raw) ? 'reconstructed' : 'live';
}

export function count(entries, key, buckets) {
  const out = Object.fromEntries([...buckets, 'other'].map((b) => [b, 0]));
  for (const e of entries) out[e[key]] += 1;
  if (out.other === 0) delete out.other;
  return out;
}

export const pct = (n, total) => (total ? Math.round((n / total) * 1000) / 10 : 0);

export function averageScores(entries, qualities) {
  const out = {};
  for (const quality of qualities) {
    const values = entries.map((e) => e.qualities[quality]).filter((n) => Number.isFinite(n));
    out[quality] = values.length
      ? Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10
      : null;
  }
  return out;
}

export function summarize(entries, qualities) {
  const total = entries.length;
  const verdicts = count(entries, 'verdict', VERDICTS);
  const without = count(entries, 'without', WITHOUT);
  const dates = entries.map((e) => e.date).filter(Boolean).sort();
  const reconstructed = entries.filter((e) => e.source === 'reconstructed').length;
  return {
    totals: {
      entries: total,
      firstDate: dates[0] ?? null,
      lastDate: dates.at(-1) ?? null,
      reconstructed,
    },
    verdicts,
    verdictRates: Object.fromEntries(Object.entries(verdicts).map(([k, n]) => [k, pct(n, total)])),
    without,
    withoutRates: Object.fromEntries(Object.entries(without).map(([k, n]) => [k, pct(n, total)])),
    qualityAverages: averageScores(entries, qualities),
  };
}
