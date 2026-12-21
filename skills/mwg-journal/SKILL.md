---
name: mwg-journal
description: Set up a modern-web-guidance usage log in an app (`init`) and turn it into a dated HTML findings report (`report`).
disable-model-invocation: true
---

# mwg-journal

Tracks whether the `modern-web-guidance` skill actually helps while building an app. Agents log every consultation; reports turn the log into a dated HTML presentation so successive reports form a timeline.

Read the subcommand after `/mwg-journal`, then follow its guide in full:

- `init` → [INIT.md](INIT.md): create the log and wire the app's agent docs to it.
- `report [style notes]` → [REPORT.md](REPORT.md): write a new dated HTML report from the log.

If no subcommand was given, ask whether the user wants `init` or `report`.

## Paths in the target app

All paths are relative to the target app's repo root.

| What | Path |
| --- | --- |
| Log | `docs/modern-web-guidance/log.md` |
| Report template (the app's chosen style) | `docs/modern-web-guidance/report-template.html` |
| Reports | `docs/modern-web-guidance/reports/YYYY-MM-DD.html`, or `YYYY-MM-DD-<suffix>.html` for extra reports on the same day |

Skill files referenced by the guides (`assets/`, `scripts/`) live next to this `SKILL.md`; resolve them from this file's directory, not the target app's.
