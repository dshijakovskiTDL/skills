# modern-web-guidance usage log

A running record of every time the `modern-web-guidance` skill was consulted while designing or building {{APP_NAME}}, and whether it changed the outcome. It feeds a separate evaluation of how useful the skill is.

Append one entry per consultation, newest first under **Entries**. Be honest about misses: "returned nothing relevant" and "told me what I already knew" are as useful to record as wins.

## Entry format

```md
### YYYY-MM-DD: <what was being built or decided>

- **Context**: <ticket, PR, or branch link>
- **Queries**: `<search query>` → <guide ids returned, or "nothing relevant">
- **Retrieved**: `<guide id>`, ...
- **What it changed**: <the concrete decision or code that differs because of the guide, with a short verbatim quote of the rule; or "nothing">
- **Would I have done this anyway?**: yes / no / partially, and why
- **Verdict**: helped / neutral / miss / misleading
```

Verdicts:

- **helped**: a guide changed the code or the decision.
- **neutral**: a relevant guide came back but confirmed what was already planned.
- **miss**: nothing relevant came back, or the CLI failed.
- **misleading**: a guide pushed toward something wrong or stale. Say what was wrong and how it was caught.

## Report style

Not chosen yet. The first `/mwg-journal report` asks for a style and records it here.

## Reports

None yet. Each `/mwg-journal report` adds a line here.

## Entries
