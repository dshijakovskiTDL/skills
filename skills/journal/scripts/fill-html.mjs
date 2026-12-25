#!/usr/bin/env node
// Usage: node fill-html.mjs <report|compare> <placeholders.json> <out.html> [--omit-delta]
// Inlines shared CSS/JS and fills the matching template. Text slots are escaped.
// Slots ending in _CARDS, _BODY, _MATRIX, or _JSON are inserted raw.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [kind, dataPath, outPath, ...flags] = process.argv.slice(2);
if (!kind || !dataPath || !outPath || !['report', 'compare'].includes(kind)) {
  console.error('Usage: node fill-html.mjs <report|compare> <placeholders.json> <out.html> [--omit-delta]');
  process.exit(1);
}

const skillDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const omitDelta = flags.includes('--omit-delta');
const data = JSON.parse(readFileSync(dataPath, 'utf8'));
let html = readFileSync(join(skillDir, 'assets', `${kind}-template.html`), 'utf8');
const css = readFileSync(join(skillDir, 'assets', 'report.css'), 'utf8');
const js = readFileSync(join(skillDir, 'assets', 'report.js'), 'utf8');

html = html.replace('/*CSS*/', css).replace('/*JS*/', js);

if (kind === 'report' && omitDelta) {
  html = html.replace(/\s*<li><a href="#delta">[\s\S]*?<\/li>/, '');
  html = html.replace(/\s*<section id="delta"[\s\S]*?<\/section>/, '');
  html = renumber(html);
}

const raw = /_(CARDS|BODY|MATRIX|JSON)$/;
const missing = [];
html = html.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_, key) => {
  if (!(key in data)) {
    missing.push(key);
    return '';
  }
  const value = data[key];
  if (key === 'REPORT_DATA_JSON') {
    const json = typeof value === 'string' ? value : JSON.stringify(value);
    return json.replace(/</g, '\\u003c');
  }
  const text = String(value);
  return raw.test(key) ? text : escapeHtml(text);
});

if (missing.length) {
  console.error(`Missing placeholders: ${[...new Set(missing)].join(', ')}`);
  process.exit(1);
}

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, html);
console.log(JSON.stringify({ wrote: outPath, kind, omitDelta }));

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renumber(source) {
  let n = 1;
  source = source.replace(/<span class="nav-num">\d+<\/span>/g, () => {
    const label = String(n).padStart(2, '0');
    n += 1;
    return `<span class="nav-num">${label}</span>`;
  });
  n = 2;
  return source.replace(/<span class="sec-kicker">\d+ · /g, () => {
    const label = String(n).padStart(2, '0');
    n += 1;
    return `<span class="sec-kicker">${label} · `;
  });
}
