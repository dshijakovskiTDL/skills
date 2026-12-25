import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

export const ROOT = process.cwd();
export const JOURNALS = join(ROOT, 'journals');
export const STATE_PATH = join(JOURNALS, '.hook-state.json');

export function readStdin() {
  return new Promise((resolve) => {
    const chunks = [];
    process.stdin.on('data', (chunk) => chunks.push(chunk));
    process.stdin.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
  });
}

export function listJournalDirs() {
  const found = new Set();
  const indexPath = join(JOURNALS, '.index.json');
  if (existsSync(indexPath)) {
    try {
      const index = JSON.parse(readFileSync(indexPath, 'utf8'));
      for (const dir of index.journals ?? []) {
        const abs = dir.startsWith('/') ? dir : join(ROOT, dir);
        if (existsSync(join(abs, 'journal.md'))) found.add(abs);
      }
    } catch {
      // Fall through to directory scan.
    }
  }
  if (existsSync(JOURNALS)) {
    for (const entry of readdirSync(JOURNALS, { withFileTypes: true })) {
      if (entry.isDirectory() && existsSync(join(JOURNALS, entry.name, 'journal.md'))) {
        found.add(join(JOURNALS, entry.name));
      }
    }
  }
  return [...found];
}

export function skillFlushScript() {
  const candidates = [
    join(ROOT, '.agents/skills/journal/scripts/flush.mjs'),
    join(process.env.HOME ?? '', '.agents/skills/journal/scripts/flush.mjs'),
  ];
  return candidates.find((path) => existsSync(path));
}

export function flushJournal(journalDir, force) {
  const script = skillFlushScript();
  if (!script) return { error: 'flush script missing' };
  const args = force ? [script, journalDir, '--force'] : [script, journalDir];
  const result = spawnSync(process.execPath, args, { encoding: 'utf8' });
  if (result.status !== 0) return { error: result.stderr || 'flush failed' };
  try {
    return JSON.parse(result.stdout.trim() || '{}');
  } catch {
    return { raw: result.stdout };
  }
}

export function pendingCount(journalDir) {
  const pendingPath = join(journalDir, 'pending.md');
  if (!existsSync(pendingPath)) return 0;
  const md = readFileSync(pendingPath, 'utf8');
  return md.split(/^### /m).length - 1;
}

export function readState() {
  if (!existsSync(STATE_PATH)) {
    return { turns: 0, reminded: false, notesSeen: 0, startedAt: Date.now() };
  }
  try {
    return JSON.parse(readFileSync(STATE_PATH, 'utf8'));
  } catch {
    return { turns: 0, reminded: false, notesSeen: 0, startedAt: Date.now() };
  }
}

export function writeState(state) {
  mkdirSync(JOURNALS, { recursive: true });
  writeFileSync(STATE_PATH, `${JSON.stringify(state, null, 2)}\n`);
}

export function totalPending() {
  return listJournalDirs().reduce((sum, dir) => sum + pendingCount(dir), 0);
}

export function logsTouchedRecently() {
  return listJournalDirs().some((dir) => {
    const logs = join(dir, 'logs');
    if (!existsSync(logs)) return false;
    return readdirSync(logs).some((file) => file.endsWith('.md'));
  });
}
