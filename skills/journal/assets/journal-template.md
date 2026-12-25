# Journal: {{SUBJECT}}

- **Subject**: {{SUBJECT}}
- **Slug**: {{SLUG}}
- **Path**: {{PATH}}
- **Cadence**: {{CADENCE}}
- **Git**: {{GIT}}
- **Hooks**: {{HOOKS}}
- **Flush threshold**: 10

## Qualities

- Ease of use
- Impact
- Reliability
- Onboarding
- Documentation

## Extra fields

- none

## Entry format

```md
### YYYY-MM-DD: <what was being built or decided>

- **Context**: <ticket, PR, branch, or short situation>
- **What happened**: <lookup, docs, API, error, workaround; keep it short>
- **What it changed**: <the concrete decision or code that differs; or "nothing">
- **Without it**: yes / no / partially, and why
- **Qualities**: Ease of use 4 — <note>; Impact 3 — <note>; Reliability 4 — <note>; Onboarding 3 — <note>; Documentation 2 — <note>
- **Verdict**: helped / neutral / miss / hurt
- **Source**: live
```

Verdicts:

- **helped**: the subject changed the work for the better.
- **neutral**: the subject was involved and confirmed the plan.
- **miss**: the subject failed to help, or a lookup found nothing useful.
- **hurt**: the subject pushed toward something wrong, slow, or costly.

Catch-up entries use `**Source**: reconstructed from git/chat`.

Compact may add `**Status**: merged` on a surviving entry. Duplicates and stale findings are removed from the logs.

## Reports

None yet. Each report adds a line here.
