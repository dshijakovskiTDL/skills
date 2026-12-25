# Report markup

Use these fragments in the placeholders JSON. The fill script inserts HTML slots raw and escapes the rest.

Report keys: `SUBJECT`, `REPORT_DATE`, `REPORT_TIMESTAMP`, `ENTRY_COUNT`, `DATE_RANGE`, `HEADLINE`, `OVERVIEW_LEAD`, `KPI_CARDS`, `DELTA_SUMMARY`, `DELTA_BODY`, `NUMBERS_LEAD`, `NUMBERS_CARDS`, `PROS_LEAD`, `PROS_CARDS`, `CONS_LEAD`, `CONS_CARDS`, `HURT_LEAD`, `HURT_BODY`, `PLAYBOOK_LEAD`, `PLAYBOOK_MATRIX`, `VERDICT_HEADLINE`, `VERDICT_BODY`, `REPORT_DATA_JSON`. Omit the `DELTA_*` keys on a first report.

Compare keys: `SUBJECTS`, `REPORT_DATE`, `REPORT_TIMESTAMP`, `ENTRY_COUNT`, `DATE_RANGE`, `HEADLINE`, `OVERVIEW_LEAD`, `KPI_CARDS`, `TIMELINE_LEAD`, `TIMELINE_BODY`, `LOOKUP_LEAD`, `LOOKUP_CARDS`, `ONBOARDING_LEAD`, `ONBOARDING_CARDS`, `RELIABILITY_LEAD`, `RELIABILITY_CARDS`, `IMPACT_LEAD`, `IMPACT_CARDS`, `COST_LEAD`, `COST_BODY`, `NUMBERS_LEAD`, `NUMBERS_CARDS`, `VERDICT_HEADLINE`, `VERDICT_BODY`, `REPORT_DATA_JSON`.

## Shared

KPI (`KPI_CARDS`):
```html
<div class="kpi"><span class="kpi-val green">66.7%</span><span class="kpi-label">Helped</span><span class="kpi-sub">8 of 12 changed the work</span></div>
```
`kpi-val` color: `green` | `accent` | `amber` | `red`.

Finding card:
```html
<div class="card">
  <span class="tag pro">Win</span>
  <h3>Clear errors on the first failed lookup</h3>
  <ul><li><strong>Documentation</strong> named the missing field.</li></ul>
  <p class="quote">“The compiler pointed at the exact prop that was wrong.”</p>
</div>
```
Tags: `pro` wins, `con` struggles. Compare subject cards omit the tag.

Quality bar:
```html
<div class="hbar-row"><span class="hbar-label">Ease of use</span><span class="hbar-track"><span class="hbar-fill" style="width:80%"></span></span><span class="hbar-val">4.0</span></div>
```

## Report

`NUMBERS_CARDS`: two cards. Segment `flex` is the count. Leave labels off segments under ~6%.
```html
<div class="card">
  <h3>Verdicts</h3>
  <div class="stacked-bar" role="img" aria-label="8 helped, 3 neutral, 1 miss">
    <div class="seg helped" style="flex:8">66.7%</div>
    <div class="seg neutral" style="flex:3">25%</div>
    <div class="seg miss" style="flex:1"></div>
  </div>
  <div class="legend"><span class="legend-item"><span class="dot helped"></span><strong>8</strong> helped</span></div>
  <h3>Without it</h3>
  <div class="stacked-bar" role="img" aria-label="2 no, 7 partially, 3 yes">
    <div class="seg anyway-no" style="flex:2"></div>
    <div class="seg anyway-partially" style="flex:7">58%</div>
    <div class="seg anyway-yes" style="flex:3">25%</div>
  </div>
</div>
<div class="card">
  <h3>Quality averages</h3>
  <div class="hbar-list">…hbar rows…</div>
</div>
```

`HURT_BODY`: one `callout danger` per hurt entry, or one `callout info` saying there were none.
```html
<div class="callout danger">
  <h3>Stale API example in the docs</h3>
  <p>What the subject suggested, why it was wrong, and how it was caught.</p>
</div>
```

`PLAYBOOK_MATRIX`: exactly three cards.
```html
<div class="card matrix-card do"><h3>Use first</h3><ul><li>Documented happy-path APIs</li></ul></div>
<div class="card matrix-card verify"><h3>Use, then cross-check</h3><ul><li>Version-specific examples</li></ul></div>
<div class="card matrix-card skip"><h3>Skip or search once</h3><ul><li>Undocumented internals</li></ul></div>
```

`DELTA_BODY`, `VERDICT_BODY`: headings, lists, or two or three `<p>` paragraphs.

## Compare

`LOOKUP_CARDS`, `ONBOARDING_CARDS`, `RELIABILITY_CARDS`, `IMPACT_CARDS`: one finding card per subject.

`TIMELINE_BODY`, `COST_BODY`: short HTML. If cost was not tracked, say so.

`NUMBERS_CARDS`: shared quality averages and verdict counts. Call out qualities tracked in only one journal.
