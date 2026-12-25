#!/usr/bin/env node
// Usage: node install-hooks.mjs <skill-dir> <app-root>
// Copies journal hook scripts into the app and merges .cursor/hooks.json.

import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [skillDir, appRoot] = process.argv.slice(2);
if (!skillDir || !appRoot) {
  console.error('Usage: node install-hooks.mjs <skill-dir> <app-root>');
  process.exit(1);
}

const hookDir = join(appRoot, '.cursor', 'hooks');
mkdirSync(hookDir, { recursive: true });

const files = [
  'journal-session-start.mjs',
  'journal-stop.mjs',
  'journal-session-end.mjs',
  'journal-pre-compact.mjs',
  'journal-before-commit.mjs',
  'journal-hook-lib.mjs',
];

for (const file of files) {
  const dest = join(hookDir, file);
  copyFileSync(join(skillDir, 'hooks', file), dest);
  chmodSync(dest, 0o755);
}

const hooksPath = join(appRoot, '.cursor', 'hooks.json');
const current = existsSync(hooksPath) ? JSON.parse(readFileSync(hooksPath, 'utf8')) : { version: 1, hooks: {} };
current.version ??= 1;
current.hooks ??= {};

const additions = {
  sessionStart: { command: 'node .cursor/hooks/journal-session-start.mjs' },
  stop: { command: 'node .cursor/hooks/journal-stop.mjs', loop_limit: 1 },
  sessionEnd: { command: 'node .cursor/hooks/journal-session-end.mjs' },
  preCompact: { command: 'node .cursor/hooks/journal-pre-compact.mjs' },
  beforeShellExecution: { command: 'node .cursor/hooks/journal-before-commit.mjs', matcher: 'git commit' },
};

for (const [event, def] of Object.entries(additions)) {
  current.hooks[event] ??= [];
  const already = current.hooks[event].some((item) => item.command === def.command);
  if (!already) current.hooks[event].push(def);
}

writeFileSync(hooksPath, `${JSON.stringify(current, null, 2)}\n`);
console.log(JSON.stringify({ hooksPath, installed: files }));
