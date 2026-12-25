# journal

An agent skill for keeping a field journal of any tool, library, framework, language, or approach while you build, then turning those logs into dated HTML reports and compare briefs.

## Install

```sh
npx skills add dshijakovskiTDL/skills --skill journal
```

## Usage

Call `/journal` with what you want. The skill infers whether to start a journal, write a report, compare journals, catch up from history, or compact the logs.

```text
/journal I wanna track React while we build this MVP
/journal how did Angular go?
/journal compare the React and Angular journals
/journal see if we had any issues during the previous 20 commits on auth
/journal compact the React journal, we upgraded to v19
```

### Start tracking

The skill confirms the default qualities (ease of use, impact, reliability, onboarding, documentation), asks whether to change them, and asks whether to track the journal in git and whether to install light Cursor hooks.

Default layout:

```text
journals/react/
├── journal.md
├── pending.md
├── logs/
│   └── 2026-W52.md
└── reports/
    └── 2026-12-24.html
```

Agents jot compact findings to `pending.md`. Those notes copy into the weekly log when the scratch pad reaches 10 notes, before a commit, at the end of a conversation, and before a report.

### Reports and compare

A journal report is a dated HTML write-up: where the subject shone, where it struggled, a usage playbook, and a bottom line. Compare puts two or more journals side by side as a decision brief.

Compact proposes merges, duplicates, and findings that a newer version has overtaken. After you confirm, it overwrites the logs with the leaner set.

## Files created in the target app

See the layout above. Compare reports land in `journals/comparisons/`.
