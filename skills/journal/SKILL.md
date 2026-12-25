---
name: journal
description: Start a usage journal for any tool, library, framework, or approach, turn the logs into dated HTML reports, compare journals, catch up from git or chat history, and compact duplicate or stale entries when asked.
disable-model-invocation: true
---

# journal

Field journal for a subject you are using while building. Agents jot compact findings; reports and compare turn those findings into judgment a person can use to choose and use tools.

Read the message after `/journal`, inspect the repo, then follow one guide in full:

- **Start tracking** a subject, or no journal exists yet for it → [INIT.md](INIT.md)
- **How did it go**, write-up, findings, report → [REPORT.md](REPORT.md)
- **Compare** two or more subjects or journal paths → [COMPARE.md](COMPARE.md)
- **Catch up** from previous commits, branches, days, or a feature → [CATCHUP.md](CATCHUP.md)
- **Compact** the logs: merge, dedupe, or drop stale findings → [COMPACT.md](COMPACT.md)

Action words are optional. Infer from the message and the repo. If two guides still fit, ask one confirmation question.

If the message is only `/journal`, ask what they want to track, review, compare, catch up, or compact.

## Paths in the target app

Default journal root: `journals/<subject-slug>/`. The initializer may name another path.

| What | Path |
| --- | --- |
| Metadata and entry format | `<journal>/journal.md` |
| Scratch pad (untracked) | `<journal>/pending.md` |
| Durable logs | `<journal>/logs/YYYY-Www.md` by default |
| Reports | `<journal>/reports/YYYY-MM-DD.html` |
| Compare reports | `journals/comparisons/YYYY-MM-DD.html` |

Skill files (`assets/`, `scripts/`, `hooks/`) live next to this `SKILL.md`. Resolve them from this file's directory.

Day-to-day logging is a short pointer in the app's agent docs, plus optional Cursor hooks. This skill loads when someone calls `/journal`.
