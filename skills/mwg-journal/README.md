# mwg-journal

An agent skill for tracking how useful the [`modern-web-guidance`](https://github.com/GoogleChrome/modern-web-guidance) CLI is while building an app, and turning that log into dated HTML presentations so you can see the trend over time.

## Install

```sh
npx skills add dshijakovskiTDL/skills --skill mwg-journal
```

Pair it with `modern-web-guidance` if you do not already have it installed:

```sh
npx skills add GoogleChrome/modern-web-guidance
```

## Usage

### 1. Initialize in an app

```text
/mwg-journal init
```

- Creates `docs/modern-web-guidance/log.md` with the structured entry format.
- Updates every existing agent doc it finds (`AGENTS.md`, `CLAUDE.md`, `.cursor/rules/*`, `.github/copilot-instructions.md`) — or creates `AGENTS.md` if none exist — so agents consult `modern-web-guidance` on UI work and log every consultation (wins and misses alike).

### 2. Generate a dated report

```text
/mwg-journal report
```

Or pass style notes for a custom look:

```text
/mwg-journal report match our app's brand palette
```

- Tallies `docs/modern-web-guidance/log.md` with `scripts/tally.mjs` (verdict breakdown, "would I have done this anyway?" breakdown, most-used guides, and delta since the previous report).
- On the first report, asks whether to use the built-in generic template or a custom style, saves it to `docs/modern-web-guidance/report-template.html`, and records the style in the log so future reports stay visually consistent.
- Writes a self-contained HTML presentation to `docs/modern-web-guidance/reports/YYYY-MM-DD.html` with a **Since Last Report** section comparing against the previous report. If a report already exists for today, asks whether to overwrite it or save under a suffix you choose (e.g. `2026-12-21-afternoon.html`).
- Adds the new report to the `## Reports` index in `docs/modern-web-guidance/log.md`.

## Files created in the target app

```text
docs/modern-web-guidance/
├── log.md
├── report-template.html
└── reports/
    ├── 2026-12-21.html
    ├── 2026-12-21-afternoon.html
    └── 2026-12-28.html
```
