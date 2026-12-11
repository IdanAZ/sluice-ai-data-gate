# Sluice · AI Data Gate

**Live demo: https://sluice-ai-data-gate.pages.dev/**

A clickable prototype of an **AI data gate**: a policy layer that inspects what employees are about to send to AI tools, classifies its sensitivity, and decides, based on **who** is sending and **where** it is going, whether to allow it, mask sensitive details, require approval, or block it. Every decision lands in an audit pipeline that feeds a governance dashboard.

> Portfolio project by **Idan Azarya** (data engineering · infrastructure · identity governance).
> *Ophira Mutual Insurance* is a fictional company. All data is synthetic. No AI model is called. Nothing leaves the browser.

## Screenshots

| Live scenario, code upload | Governance overview |
|---|---|
| ![Side-by-side original message and what the AI will see, with the substitution mapping table](screenshots/scenario/desktop_code_08_swap.png) | ![Governance overview with KPIs, decisions per day and the safe substitutes panel](screenshots/desktop_08_overview.png) |

| Re-identified AI reply | Approver inbox |
|---|---|
| ![Simulated AI reply re-identified locally for the user](screenshots/desktop_03_reidentified.png) | ![Simulated approver inbox](screenshots/desktop_06_approver_inbox.png) |

| Policy rules and impact replay | Data pipeline |
|---|---|
| ![Policy rules with draft impact preview](screenshots/desktop_12_rules_impact.png) | ![Data pipeline architecture](screenshots/desktop_15_pipeline.png) |

Phone (390 px): [substitute preview](screenshots/phone_01_substitute_preview.png) · [audit log as cards](screenshots/phone_09_audit.png) · [overview with tooltip](screenshots/phone_18_tooltip.png)

## What's inside

| Area | What it does |
|---|---|
| **Send to AI** (employee view) | Compose box with live inline highlighting, file attach (.txt .csv .md, simple .docx and .pdf parsed client-side), classification label, risk score, decision with a plain-language reason, one-click redacted version, approval request with justification, and a "where could this go?" comparison across destinations. |
| **Live scenario** | A split-screen walkthrough that plays like a short video (Play, Pause, Replay, previous/next, step dots, speed, keyboard). Left: the employee's view. Right: the gate pipeline behind the scenes, in sync step by step, from intercept and detectors (check digit, Luhn, mod-97, key formats, entropy) through classification, policy lookup, the Substitute decision, the offer and acceptance, substitute generation with mapping-vault entries, leak check, outbound payload, AI reply, local re-identification and the audit record, with timings in ms and a progress rail. Scenario A is a chat message with a login, an Israeli ID, an IBAN, a card and a salary. Scenario B is a code upload with an API key, a DB password in a connection string, an internal hostname and IP, and customer emails, with a side-by-side diff. On phones the two sides become tabs with a sync indicator. Reduced-motion preference is respected. |
| **Safe substitutes** | For Confidential content the gate can swap each sensitive value for a realistic fake (valid-check-digit Israeli ID, Luhn test card, valid IBAN, gender-consistent names, reserved-domain emails, shifted dates, perturbed amounts, same-shape fake secrets, neutral codenames). Side-by-side original / what the AI sees, a mapping table, a leak check, a simulated AI reply, and **Re-identify locally** from a 24 h in-company mapping vault. "Substitute" is a first-class policy action next to Allow, Redact, Approve and Block. |
| **Approvals** | Simulated approver inbox: pending and decided queues per approver, review drawer, approve or deny (a comment is required to deny). Live requests from the compose view appear in the inbox. |
| **Policy rules** | Ordered rules (finding × department × destination × min count → action). Edit in a drawer, reorder, enable or disable. Changes go to a **draft**, which you can **replay against 30 days of history** before publishing a new version. |
| **Labels & detectors** | Label taxonomy (Public / Internal / Confidential / Restricted) with default actions per destination tier, plus a detector catalog (label, threshold, on/off). |
| **Policy sandbox** | Rule-by-rule evaluation trace, plus a department × destination matrix that shows how identity changes the outcome. |
| **Governance overview** | KPIs, decisions per day, public-tool share trend, top findings, intervention heatmap, high-risk requests and most-triggered rules. Token filters, CSV export. |
| **Audit log** | 6,400 synthetic events with sortable columns, token filters, search, pagination and CSV export. Each record has a **lineage** page (gateway → classifier → policy → decision → audit store → analytics) and its stored JSON. |
| **Data pipeline** | Architecture diagram, audit event contract, data quality checks. |

## Detectors
Israeli ID (check digit), payment card (issuer prefix + Luhn), IBAN (mod-97), email, phone (IL formats), secrets (cloud keys, tokens, private keys, `password=`), source code (structural heuristics), bulk personal data (10+ identifiers), HR/compensation, medical (vocabulary + ICD-10), legal/contract, internal project codenames, sensitivity markings.

## Run locally
```
python3 gen/generate.py      # regenerate synthetic data and sample files (deterministic)
./build.sh                   # concatenate src/*.js into site/app.js
python3 -m http.server 8961 -d site
```
Static site, no backend and no build dependencies. Deploys as-is to any static host.

## Tests
`node test/scenario.mjs` runs 46 checks on the live scenario. `node test/verify.mjs` runs 154 checks (engine, substitute validity, consistency, no-leak and re-identification round-trips, compose, approvals, file parsing, filters, export, policy draft/replay/publish, tooltips, phone card layouts). `node test/a11y.mjs` runs axe-core on every view at 1440px and 390px, including the dialog and drawer states.

## Stack
Vanilla JS, CSS, and hand-rolled SVG charts. Client-side .docx and .pdf text extraction uses the browser's `DecompressionStream`. Python data generator. Puppeteer and axe-core for tests. Typeface: IBM Plex (SIL OFL).

## Help tooltips
Every heading, KPI card and table carries a plain-English tooltip (what it shows, how it is calculated). It opens on hover, on keyboard focus and on tap, is dismissed with Esc, never clips at screen edges, and is exposed with `aria-describedby` and `role=tooltip`. Texts live in `src/00_tips.js`.

## License
MIT. See [LICENSE](LICENSE). The IBM Plex fonts are licensed under the SIL Open Font License.

## Outcome screen

When a Live scenario (text or code) reaches its last step, and after a message is sent from Send to AI (and again after re-identifying the reply), Sluice shows an outcome screen: a plain-language headline, count-up KPIs (detected, substituted, left the company = 0, added latency, illustrative time saved), a visual "Without Sluice vs With Sluice" comparison, a recap of the key moments (click a moment to jump back to that step in the scenario), the audit record link and vault expiry, and next-step buttons. Tests: `node test/finale.mjs`.
