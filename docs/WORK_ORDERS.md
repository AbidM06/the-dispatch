# WORK ORDERS — the evidence-gate programme

> Written by the overseer model (Claude, Fable) for the builder model (Claude Opus 5.5; Sonnet 5.5
> for deletion-type orders, D-42).
> One work order = one branch = one draft pull request. Codex cross-reviews as usual
> (AGENTS.md). The overseer checks each result before the next order starts.
> Decisions behind this file: D-33 to D-39 in `docs/DECISIONS.md`.

## Why this programme exists

The owner's rule (D-33): **an opinion is shown only if it is backed by evidence.** Today the
code enforces that for numbers, not for opinions. An audit on 2026-11-15 found:

- The quality gate fails a report only for unsupported **facts**
  (`server/research/claimLedger.js`, `unsupportedMaterialClaims`). Opinions, inferences and
  forecasts skip checking, and nothing links an opinion to the facts it rests on.
- After a revision, failed claims are relabelled `PARTIALLY_VERIFIED` in code without being
  re-checked (`server/research/orchestrator.js`, the loop under "Reconcile ledger").
- Prompts force counts ("exactly 7 risks", "exactly 4-6 trades") and some report templates
  arrive with opinions already filled in (FX pairs with directions).
- News is explained from headlines only, by one unchecked call (the Morning Bulletin).
- Report opinions and red-team warnings are never scored. Only idea cards are.

## The target shape (applies from WO-03 onward)

Three kinds of statement, each with its own gate:

| Kind | Example | Passes when |
|---|---|---|
| **Fact** | "US 10Y is 4.31%" | A code check matches it to a fetched, dated, non-stale figure |
| **Explanation** | "Higher oil feeds headline CPI" | Every sentence cites supplied inputs by id, and a narrow check (reviewer sees only the sentence and its evidence) answers "supports" |
| **Opinion** | "Short EUR/USD into the ECB" | It cites evidence, carries a "proved wrong if" condition that code can score against a Markets instrument by a date, and is logged to the record |

Rules that follow:

- **Cite or drop.** A statement with no evidence ids is removed by code and counted on
  screen ("3 opinions removed: no evidence"). It is never shown.
- **No quotas.** Zero opinions is a valid result.
- **Sentiment is evidence only when measured and sourced** (prediction-market odds,
  positioning, surveys). It is labelled as sentiment and is never the only support.
- **Return the unit, not the batch.** A failed statement goes back alone; code merges the fix;
  only that statement is re-checked. Passed text cannot change.
- **Code before models.** Anything describable without "judge, decide, assess, summarise" is
  code. A model's own confidence is never a gate input.
- **Every passing opinion is logged automatically** — append-only, never hand-picked (D-16).

## How to work an order (builder)

1. Read `AGENTS.md`, `docs/HANDOFF.md`, `docs/DECISIONS.md`, then the order.
2. **Write the failing test first.** Each order lists acceptance tests; they must fail on the
   starting code and pass on yours.
3. Stay inside "Scope". Anything else you notice goes in the PR description under
   "Noticed, not changed".
4. No new paid call, schedule or page-load fetch (D-07). Every Claude call goes through
   `claudeTransport` (D-10). No invented data anywhere (D-02).
5. Finish: `npm test` green, HANDOFF updated, draft PR opened, `@codex review` requested.
6. Explain the change in the PR description in plain English for a beginner.

---

## WO-01 — Integrity fixes · status: MERGED (PR #15, 2026-11-15; 618 tests pass on `main`)

**Goal:** remove four places where the system asserts something it has not checked, or is
pushed to produce an opinion. No new features, no extra AI cost.

### 1. Three tests fail on `main` today (do this first, as its own commit)

`npm test` on 2026-11-15 gives 600 passed, 3 failed, with no code change since they last
passed on 2026-10-22. Likely cause: fixtures with fixed dates measured against the real
clock. Confirm the cause before fixing.

- `tests/journalTracking.test.js` — "the newest (possibly still-trading) bar is never scored"
  (expects `{ status: "open", markDate: "2026-09-02" }`).
- `tests/curveMacro.test.js` — "GET /macro lists the catalogue … /curve serves the curve"
  (expects 200, gets 502).
- `tests/economicCalendar.test.js` — "events, source and what FRED does not list"
  (expects `economicMissing` to equal `["FOMC decision"]`, gets one extra entry).

Make the tests independent of the real date (pin the clock to match the fixtures, or build
fixtures relative to now). Do not weaken an assertion or skip a test. If a failure is a real
bug in server code, fix the code and say so.

### 2. A revision must not upgrade a claim it did not re-check

In `server/research/orchestrator.js`, after `leadAnalyst.revise`, claims that hard-failed as
`UNSUPPORTED` are set to `PARTIALLY_VERIFIED`. Nothing verified them.

Required behaviour:

- Add a claim status `REVISED_UNCHECKED` (`server/research/claimLedger.js`). After a
  revision, a claim that failed as `UNSUPPORTED` gets this status, with the round in `notes`.
  Confidence stays capped as now. It is never set to `VERIFIED` or `PARTIALLY_VERIFIED` by
  the revision loop.
- `REVISED_UNCHECKED` does not re-trigger the `UNSUPPORTED_MATERIAL_CLAIM` hard fail
  (otherwise no revision could ever clear), but a report holding any such claim can never be a
  clean `APPROVED`: the final status is at most `APPROVED_WITH_CAVEATS`, and
  `institutionalQA` carries a plain line such as "2 claims were rewritten after failing the
  check and were not re-checked".
- The client shows the status readably ("REVISED, NOT RE-CHECKED") in the claim ledger and
  shows that line in the QA strip. `claimSummary` counts it separately.
- A real re-check of revised text is WO-04. Do not add calls here.

Acceptance tests: a pipeline run with one HIGH `FACT` claim audited `UNSUPPORTED`, then a
revision, ends with that claim `REVISED_UNCHECKED`, the status not `APPROVED`, and the line
present. No claim's status improves inside the revision loop.

### 3. Report templates must not arrive with opinions or example figures filled in

`AGENTS.md` already says placeholders are type descriptors, never worked examples — the
equity template was fixed after reports kept returning its example "46%". The other types
were not. In `server/providers/anthropic.js`, `fetchResearchReport`:

- **fx**: `pairViews` lists four named pairs with directions (EUR/USD SHORT, USD/JPY LONG,
  AUD/NZD LONG, EUR/NOK SHORT) and fixed horizons. Replace with descriptors; ask for 2–4
  pair views, only for pairs the evidence supports. `keyTakeaways` slots that pre-write a
  stance ("Long X vs Y screens well...", "We stay bearish/bullish beyond...") and the
  `stance` examples ("Hawkish hold") become descriptors too.
- **rates**: pair targets with example levels ("e.g. 145", "e.g. 1.05-1.09").
- **commodities**: example prices, dates, sources and scenario probabilities
  ("$112.40/bbl", "Apr 4, 2026", "20% / 55% / 25%", "CME / Bloomberg").
- **macro**: example anchors and magnitudes ("Oil at $80/bbl, Strait disruption 5 days",
  "Strait closed 5 weeks", "31bp FCI tightening", the `topTrade` example).
- **equity**: the default focus still says "Include specific AMD implications" and the search
  line names "AMD estimates" — a leftover from the owner's old holdings. Remove both.
- Sweep the remaining types (thematic, sector) for the same pattern.

Keep every JSON key and shape exactly as it is: the client renderers depend on them. Only
placeholder text and counts change. Naming which central banks to cover is fine; pre-writing
their stance is not.

Acceptance tests (use `fetchResearchReport(..., { specOnly: true })`, as
`tests/research.test.js` already does for equity): for all seven types the prompt contains no
pre-filled direction next to a named instrument, no `e.g.` followed by a digit, and no "AMD".

### 4. Events / Risk: "up to", not "exactly"

`fetchAllAnalysis` in `server/providers/anthropic.js` demands "exactly 5" events, "exactly 7"
risks and "exactly 3" econ items; `server/schemas/index.js` enforces `risks` with
`.length(7)`. A fixed count forces the model to pad with weak items.

- Prompt: "up to N, ranked; include an item only if a source you found this session supports
  it; fewer is correct; an empty list is acceptable".
- Schema: allow 0..N. Client: the Events and Risk panels render any count, and an empty
  list shows a plain "nothing met the evidence bar" message, not a blank or a crash.
- Check every reader of these arrays (routes `events.js`, `risk.js`, `aiRefreshJob.js`, the
  no-AI narrative, the client) for an assumption of fixed length.

Acceptance tests: a response with 3 risks and 0 events validates and is served; the old
"exactly" wording is gone from the prompt.

### Scope

In: the four items above, their tests, HANDOFF, and one line per item in the PR description.

Out: the Morning Bulletin (WO-03 replaces it — do not edit its prompt), the bank and
named-strategist personas in report prompts (owner has not decided), any new status beyond
`REVISED_UNCHECKED`, anything in WO-02 to WO-05.

---

## Cost discipline for every order (added after WO-01)

The WO-01 session reported about $10 of usage, most of it from re-reading a very large context
on every turn. From WO-02 on:

- **Never read `client/index.html` or `server/providers/anthropic.js` whole.** Search for the
  lines you need (`grep -n`) and read only those ranges.
- Keep command output short (`npm test --silent 2>&1 | tail -8`; pipe diffs through `head`).
- Do not use subagents. Do not re-read files you have already read.
- One browser check at the end, not after every change.

---

## WO-02 — Cleanup: UMUSHROOM view, AMD box, neutral prompts · status: MERGED (PR #18, 2026-11-15; 607 tests)

**Goal:** remove three leftovers the owner no longer wants. Deletions and wording only; no new
feature, no new AI call, no change to any report's JSON shape other than the one key named in
item 2.

### 1. Remove the UMUSHROOM view (D-37)

Delete: the Journal tab's UMUSHROOM view and its view switch in `client/index.html`,
`server/umushroom/`, `server/routes/umushroom.js`, its mount in `server/index.js`,
`tests/umushroom.test.js`, `UMUSHROOM_RAW_BASE` in `.env.example`, and every UMUSHROOM mention
in `AGENTS.md` (env table, architecture list, the D-22 paragraph's paper-portfolio sentence).
The idea-card Journal becomes the only Journal view, with no switch. In `docs/DECISIONS.md`
mark D-23 and D-25 "Superseded by D-37" (edit only those two rows' Decision cell prefix; the
table is otherwise append-only). `tests/publicRepoGuard.test.js` stays as it is.

Acceptance: `git grep -i umushroom -- server client tests .env.example AGENTS.md` prints
nothing; `GET /api/umushroom` is a 404; the Journal tab loads with no page error.

### 2. Remove the dedicated AMD section from equity reports (D-40)

The equity template in `server/providers/anthropic.js` still asks for an `amdImplications`
object, and `client/index.html` renders it as its own box (search `amdImplications`). AMD was
one of the owner's old holdings. Remove the key from the template, the box from the client, and
any validator, schema or test that expects it. Reports already stored that carry the key must
still open without error (the box simply no longer shows).

Do NOT touch: AMD in the Markets watchlist (`server/markets/instruments.js`,
`service.js`), the glossary examples, or the Alpha Vantage / Polygon providers.

Acceptance: the equity prompt (via `{ specOnly: true }`) does not contain "amd" in any case;
a stored report fixture with `amdImplications` renders with no page error.

### 3. No prompt claims to be a named bank or a named person (D-40)

Report and macro prompts in `server/providers/anthropic.js` tell the model it works at a real
firm ("BofA Global Research", "Goldman Sachs", "Morgan Stanley", "JPMorgan / Goldman Sachs
tier"), name real strategists, name a real publication series ("World Through a Thematic
Lens", "US Equity Views", "Global Economics Comment"), and ask for a firm's house phrases
("BofA language: ..."). The app is shown live to people in the industry; it must not present
itself as any of them.

- Replace each with a neutral role that names only the job, e.g. "a senior G10 FX strategist
  writing for institutional readers". Keep the analytical instructions and every JSON key.
- Remove the house-phrase instruction and any "X-style" wording in prompts and in code
  comments next to them.
- Check `client/index.html` for labels or titles that present a report as a bank's product
  (search the firm names). A disclaimer that says the app is NOT affiliated with a firm may
  stay. Interview-prep and glossary text that discusses real banks as subject matter stays.
- Data-series names stay (e.g. "ICE BofA US High Yield OAS" is the real name of the index).

Acceptance test: for all seven report types plus the macro view/clients and pitch prompts that
expose a spec, the system and user prompt contain none of: BofA, Bank of America, Goldman,
Morgan Stanley, JPMorgan, JPM, Struyven, Currie, bulge-bracket. Where a prompt has no
`specOnly` path, a source-level test over the prompt-building file is acceptable, with the
data-series names allow-listed explicitly.

### Scope

In: the three items, their tests, `AGENTS.md`, HANDOFF (also mark WO-01 as merged there).
Out: the Morning Bulletin, the news card (WO-03), the report gate (WO-04), any reader-facing
wording beyond the labels named above.

---

## WO-03 — News card · status: MERGED (PR #19, 2026-11-15; 643 tests); NOT yet run against the live AI — the owner tests one card on the Mac (D-35, D-38, D-41, D-43)

**Goal:** press a button on a headline and get a card that says what happened, what moved, why
it matters and what to watch — where every sentence shows its evidence, and anything without
evidence has been removed by code and counted. This is the first full build of the target
shape. There is no per-card cost target and no search limit (D-43): the real cost is shown on
the receipt. Overseer's rough estimate $0.15-0.30 a card, NOT measured; the daily USD cap
stays the runaway guard.

**The card explains; it does not recommend.** A trade opinion still comes only from the
existing "generate idea" button, which already cites supplied inputs, is logged to the Journal
and is scored (D-41). The Morning Bulletin is NOT touched in this order: it is removed in a
later cleanup, after the owner has seen the card work on the Mac with the real AI.

### The graph

```
inputs (code) ─► writer (Sonnet, 1 call, web search not capped) ─► gate A (code) ─► gate B (Sonnet, 1 call) ─► merge + store (code)
```

1. **Inputs — code, $0.** Build one registry of everything the writer may cite, each with an
   id, source, time and link: headlines `N#` (Finnhub, as the News tab holds them), market
   lines `M:ID` (Markets snapshot: value, change, freshness, STALE flag), calendar `C#` (stored
   FRED calendar), verified macro facts `F:key` (`macroContext`). Reuse the builders in
   `server/ideas/generator.js` — move them to a shared module both use; do not copy them.
2. **What moved — code, $0.** From the snapshot alone: per asset group, the instruments with
   the largest move since their previous close (rates and spreads in bp, others in %). Each row
   keeps its source, time and STALE flag. No model writes this section.
3. **Writer — one Sonnet call** (`callAgent`, new role `newscard`), with the web-search tool and
   **no limit on the number of searches** (D-43: the owner wants accuracy first; do not send
   `max_uses`). Build the request with `webSearchTool(model)` / `models.searchRequest` as
   research does. The receipt shows how many searches ran and what they cost. It receives the focus headline,
   the other headlines, the market lines, calendar and facts. It returns JSON only:
   - `whatHappened`: 2–3 sentences, each `{ text, basedOn: [ids] }`
   - `whyItMatters`: 2–5 sentences, each `{ text, basedOn }` — the chain from event to
     variable to asset, one link per sentence
   - `sentiment`: 0–2 sentences, each `{ text, basedOn }` — allowed ONLY when it cites a
     measured sentiment input (today: prediction-market lines); otherwise omit
   - `whatWouldChangeIt`: 1–2 sentences, each `{ text, basedOn }`
   Rules in the prompt: use figures exactly as given, never compute or recall one; no
   recommendation, direction, target or trade; a sentence with nothing to cite is left out;
   fewer sentences is correct. Web-search support arrives as the tool's cite markup — resolve
   it server-side to the sources actually returned (`parseCiteTags` / `extractSearchSources`
   do this for research) and register them as `W#` inputs. The model never writes a URL.
   **A `W#` record must carry the passage text the API itself returned for that citation**,
   not only URL, title and page age (which is all today's helpers keep — extend them, and
   confirm against the API docs which response field holds the cited source text). The
   writer's own sentence is never evidence for itself. If the response gives no passage for a
   `W#`, that source cannot support anything: a sentence whose only evidence is such a source
   is removed under "search evidence unavailable" (Codex review of PR #16).
   For the "top story" button the same call first picks the headline that best explains
   today's moves and returns `selection: { ref, reason, basedOn }`; it must not pick the
   previous card's story unless something new and material happened.
4. **Gate A — code, $0 (cite or drop).** For each sentence: every id in `basedOn` exists in
   the registry and the sentence has at least one piece of evidence (an id or a resolved
   search source); a `sentiment` sentence cites at least one sentiment-eligible input; every
   figure in the sentence appears in the TEXT of one of its cited inputs — the registry line
   for `N#` / `M:` / `C#` / `F:`, the API-returned passage for `W#` (reuse the number / date / tenor
   handling in `server/research/factCheck.js`; be conservative the same way). A sentence that
   fails is removed and recorded with its reason. A sentence citing a STALE input is kept and
   tagged STALE.
5. **Gate B — one Sonnet call (`models.sonnetModel()`, D-43; not Haiku), no search (does the evidence support the sentence?).** It
   sees ONLY each surviving model-written sentence — `whatHappened` included, so a false
   account of the story cannot pass on a citation alone — next to the text of its own cited
   evidence (registry lines and API-returned passages, never the writer's prose): not the
   card, not the other sentences. Per sentence it
   returns `{ verdict: SUPPORTS | PARTLY | NO, recommendation: true|false, reason }`. Code then
   applies it: `NO` → removed; `recommendation: true` → removed ("news cards explain only");
   `PARTLY` → shown with a "partly supported" tag and the reason. The model's own confidence is
   never asked for or used. If this call fails (after one retry on a temporary error, as
   `safeReview` does) the card is saved and shown with every such sentence tagged
   "NOT CHECKED" and a banner giving the reason — never shown as checked.
6. **What to watch — code, $0.** The next calendar events (up to 3, within 14 days) with date
   and previous reading, straight from the stored calendar.
7. **Merge and store — code.** Assemble the card from what passed. Append it to an
   append-only file `data/news_cards.jsonl` (gitignored; memory-only in tests unless a path
   env var is set), frozen with a hash like Journal entries. Store the removed sentences with
   their reasons for audit. If no `whyItMatters` sentence survives, the card says "No
   explanation met the evidence bar" and still shows the code-built sections.

No rewrite loop in this order: a failed sentence is dropped, not sent back (single-sentence
correction arrives with WO-04). No schedule, no call on page load.

### Routes (all button-driven; POST routes behind `requireWriteAuth`)

- `POST /api/news/card` `{ headlineId }` or `{ top: true }` → the stored card.
- `GET /api/news/cards` (newest first) · `GET /api/news/cards/:id`.
- AI off, budget cap hit, or the writer fails → 503 `available: false` + the plain reason;
  nothing is stored (D-02, D-19). Every call goes through `claudeTransport` inside
  `runWithContext({ receipt })`; the receipt is stored on the card.

### Client (News tab)

- An "Explain" button on each headline and an "Explain top story" button, each showing the
  usual spend chip; a list of stored cards, newest first, which open instantly (this is what
  a live demo shows).
- The card, top to bottom: headline with source, time and link → What happened → What moved
  (table) → Why it matters → Sentiment (measured), only if present → What would change it →
  What to watch → a line such as "3 sentences removed: 2 no evidence, 1 figure not in its
  evidence" (counts and reasons only; removed text is never displayed, D-33) → the cost
  receipt → the existing "generate idea" button for that headline.
- Each sentence shows its evidence as small source chips (publisher, time, link), the same
  way idea cards show "based on". STALE, "partly supported" and "NOT CHECKED" tags are visible.

### Acceptance tests (mock `callAgent` as `tests/ideas.test.js` does)

**The overseer has already written `tests/newsCard.test.js`** (D-42): it covers tests 1-10 and 12
below through the routes, and its header pins the contract — route shapes, the two `callAgent`
roles (`newscard`, `newscheck`), the gate B prompt and reply format, the card shape, the removal
reasons and the sentence tags. Build to that contract. The builder adds the tests that need the
transport or the search-response shape: both calls on the receipt (10), `W#` passages (11) and
the no-scheduler guard (13). If a test's plumbing is wrong, fix the plumbing and say so in the
PR; do not loosen an assertion.

1. A sentence with an empty `basedOn` and no search source is absent from the stored card and
   counted under "no evidence".
2. A sentence citing an id that is not in the registry is removed (the model cannot invent a
   source).
3. A sentence stating a figure that appears in none of its cited inputs is removed and counted
   under "figure not in its evidence"; the same sentence with the figure present survives.
4. A `sentiment` sentence citing only a headline is removed; one citing a prediction-market
   line survives and is labelled as sentiment.
5. Gate B `NO` → removed; `recommendation: true` → removed; `PARTLY` → kept with the tag.
6. Gate B is called with only sentences and their own evidence text (assert the prompt does
   not contain an uncited headline).
7. Gate B failing twice → the card is stored with "NOT CHECKED" on those sentences and a
   banner reason; it is never marked checked.
8. Writer failure or AI off → 503 `available: false`, nothing stored.
9. No `whyItMatters` survives → the card carries the "no explanation met the evidence bar"
   state and still has What moved and What to watch.
10. The stored card carries a receipt with both calls on it; the file is append-only (no
    route edits or deletes a card).
11. A sentence supported only by a `W#` source: with the figure present in the returned
    passage it survives; with no passage returned it is removed under "search evidence
    unavailable"; the writer's own text is never passed to either gate as evidence.
12. A `whatHappened` sentence that contradicts its cited headline gets `NO` and is removed; a
    recommendation placed in `whatHappened` is removed too.
13. No new timer, scheduler or page-load fetch (extend the existing guard in
    `tests/reviewFixes.test.js` or equivalent).

### Scope

In: the above, `AGENTS.md` section for the news card, HANDOFF, `.env.example` for any new
setting (e.g. a model override for the two roles). Out: the Morning Bulletin and its
providers, idea cards' behaviour, research reports, any FT or paywalled source, any rewrite
loop, the Journal record view (WO-05).

## WO-04 — Research reports on the same gate · status: SPECIFIED 2026-12-10 (owner's choices: D-46); not started

**Goal:** a research report shows only sentences that rest on evidence, as the news card does.
Every prose sentence cites supplied inputs or is removed and counted. Every opinion, including
the AI's own forecast numbers, also carries a "proved wrong if" condition that code can score,
and is logged automatically. Today's check pulls claims out of finished prose (Haiku extraction)
and cannot point to the sentence a claim came from, so it cannot remove that sentence. That is
the defect this order fixes.

**Owner's choices (D-46):** keep each report type's layout, but every prose field becomes a list
of cited sentences. The sentence evidence check **replaces the data auditor**. The red team,
cross-asset PM and IC chair stay as **commentary** (shown and logged, never the gate). Forecast
tables (scenarios, EPS, forecast charts, `estimates[]`) are **opinions**. Old stored reports stay
visible with a label. Built in **two PRs**: the pipeline plus the rates report, then the other six.

**Builder:** Claude Opus 5.5 (new logic, D-42). **Tests first by the overseer session** (D-45 §1),
then the build in a separate session, then a cold review in a third.

### What is reused (do not rebuild)
- `server/inputs/registry.js`: `marketEvidence()` (`M:ID`, rates carry the move in bp),
  `calendarEvidence()` (`C#`), `factsEvidence(macroCtx)` (`F:key`), `newsEvidence()` (`N#`).
- `server/news/gates.js`: `readWriterReply()` (the API's `cited_text` passages become `W#`; never
  the writer's own prose), `gateA()`, `checkPrompt()`, `applyVerdicts()`, `EXCLUDED_DOMAINS`
  (no Financial Times, D-38). Generalise them where needed (for example a section list passed in
  instead of the news card's fixed `SECTIONS`) and keep every news-card test green unchanged.
- `callAgent(role, system, user, { search: true, withContent: true, blockedDomains })` from
  `research/llm.js`. The draft of a gated type MUST use it: the passages only exist in the content
  blocks. `fetchResearchReport`'s text-only path loses them.
- **Register every new role explicitly (Codex review of PR #21).** `modelForRole()` falls back to
  Haiku for a role it does not know, so an unregistered `draft` or `evidencecheck` would silently run
  on Haiku (breaks D-19). Add both to `ROLE_DEFAULTS` as `models.sonnetModel()`, to `ROLE_ENV`
  (`RESEARCH_DRAFT_MODEL`, `RESEARCH_EVIDENCE_CHECK_MODEL`) and to `ROLE_LABEL`; the returned-units
  call uses the existing `lead` role (already Sonnet).
- The receipt (`transport.runWithContext({ receipt })`), `macroContext` (D-20 refresh before every
  report), `exhibits.js`, the report store, versions and the interrogation chat: unchanged.

### The new graph (for a gated type)
```
refresh Markets (free) → inputs (code: F:, M:, C#)
  → writer draft      callAgent("draft", …, search on, no max_uses, withContent)     Sonnet
  → gate A            code, per sentence (gates.gateA)
  → gate B            one call, each sentence with ITS OWN evidence only             Sonnet, role "evidencecheck"
  → return the units  one call with ONLY the sentences gate B said NO to             Sonnet, role "lead"
                      (each with its own evidence and the reason); code merges the
                      replacements in place; ONLY the replacements go through gate A
                      and gate B again (role "evidencecheck"). One round. A replacement
                      that fails again is removed and counted. Passed text never changes.
  → opinion check     code: condition valid (below), else removed
  → PARALLEL commentary on the GATED report: red team (Opus) + cross-asset PM (Sonnet)
  → IC chair          (Opus) commentary + its 15 scores, shown as "IC chair's view"
  → log opinions      code, append-only (below)
  → store             code
```
Removed from a gated type: claim extraction (Haiku), the data auditor, `leadAnalyst.revise()`,
the gate-driven revision loop and `REVISED_UNCHECKED`. The claim ledger in the QA panel is
built by code from the gated sentences: each sentence is a claim, and its status comes from
gate A and gate B (`SUPPORTED`, `PARTLY_SUPPORTED`, `REMOVED:<reason>`, `NOT_CHECKED`). A
failed reviewer (red team, PM, chair) is retried once and then shown `NOT_RUN`, as today
(D-19), but it no longer changes whether the report is shown.

**Status shown for a gated report** (replaces APPROVED / APPROVED WITH CAVEATS / REVISION
REQUIRED): code-built counts, e.g. "41 sentences shown · 6 removed (3 no evidence, 2 not
supported, 1 figure not in evidence) · 4 partly supported · 2 opinions logged". If gate B failed
twice: "NOT CHECKED: <reason>" banner, every sentence tagged `not_checked`, as on the news card.

### Sentences, opinions and conditions
- **Sentence:** `{ text, basedOn: [ids], tags[], checkReason? }`. Same rules as the news card:
  unknown id → removed; no id → removed; every figure must appear in one cited input's evidence
  text; a STALE input is kept and tagged; `recommendation: true` from gate B → removed **unless the
  sentence is an opinion** (opinions are allowed in reports; they need the condition below).
- **Opinion**: the forecast itself is STRUCTURED, never free text (Codex review of PR #21: a
  forecast level is new by definition, so the figure rule would reject every real forecast):
  ```
  { instrument: "M:ID", direction: "higher"|"lower", target: <number>, byDate: "YYYY-MM-DD",
    rationale: [ sentence, … ],                 // why: ordinary sentences with basedOn
    provedWrongIf: { comparator: "above"|"below", level: <number>, byDate: "YYYY-MM-DD" } }
  ```
  The line shown ("USD/JPY lower, target 140 by 2027-03-01 · proved wrong if above 155 by
  2027-03-01") is **built by code** from these fields, so the model writes no sentence that
  contains the forecast figures. `target` and `provedWrongIf.level` are the opinion's **declared
  forecast values**: they are exempt from the figure check and are checked only by code:
  `instrument` is in the Markets snapshot and not a prediction market; both levels are finite, in
  that instrument's unit and within 50% of its current value (a units sanity bound, like D-20's);
  `direction` agrees with `target` against the current value; the `provedWrongIf` level is on the
  other side of the current value from the target; both dates are after today and at most 366 days
  away. The **rationale sentences are ordinary sentences**: gate A (every figure in them must be in
  their cited evidence, so an invented historical figure there is removed as usual) and gate B. Gate
  B's question for a rationale sentence is unchanged ("does the evidence support this sentence?");
  it is never asked whether the target will be reached. An opinion is kept only if its code checks
  pass AND at least one rationale sentence survives both gates; otherwise it is removed and counted
  (`no_scoreable_condition`, `no_supported_rationale`). Opinions are exempt from gate B's
  `recommendation` removal. **Zero opinions is a valid report** (D-34).
- **Forecast numbers are opinions** (D-46): a forecast row or chart point becomes one opinion. If it
  cannot be tied to a Markets instrument (for example index EPS, which Markets does not carry), it is
  removed and counted (`not_scoreable`). The section says "N forecasts removed: no Markets
  instrument to score them against". It is never shown unscored.
- **Logging (D-36):** each opinion that passes is appended to `data/report_opinions.jsonl`
  (gitignored; memory-only in tests unless `REPORT_OPINIONS_PATH`), one line per opinion with
  `reportId`, `reportType`, `generatedAt`, the opinion, its evidence labels, the instrument's value
  and its source and time at generation, and a SHA-256 hash (sorted keys, like the Journal).
  `GET /api/research/opinions` reads it and reports `integrity`. There is no edit or delete route.
  Scoring is WO-05.

### PR 1 — pipeline + the rates report

Rates template, field by field (`providers/anthropic.js`; keep the JSON keys so the renderer
keeps working, but change their shape):

| Field today | Becomes | Kind |
|---|---|---|
| `title`, `subtitle` | one gated sentence each; if removed, the title is code-built ("Rates report · <date>") and the subtitle is left out | explanation |
| `keyTakeaways[]`, `executiveSummary`, `thePuzzle`, `flowAnalysis`, `clientConversations` | lists of sentences | explanation |
| `catalysts[]` | Two kinds (Codex review of PR #21: a name and date beside a cited detail were never checked). **Calendar catalyst:** the model gives only `{ ref: "C#", detail: sentence }`; the event name and date are **copied by code from that calendar entry**, never written by the model. **Searched catalyst** (not in the FRED calendar, e.g. a central-bank meeting): one sentence that names the event and its date, `basedOn` a `W#`, gated as a whole, so the date must appear in the cited passage (gate A) and gate B sees event, date and detail together. The `impact` enum (POSITIVE/NEGATIVE/MIXED) is **removed** because it is an unscoreable opinion | explanation |
| `levelTargets[]` | opinions with `provedWrongIf` (USD/JPY → `M:USDJPY`, EUR/USD → `M:EURUSD`; US 10Y and 2s10s allowed as `M:US10Y`, `M:T10Y2Y`) | opinion |

The prompt lists the input ids and their evidence lines (as the news card's writer prompt does),
asks for JSON only, says that sentences without ids will be removed, and says that zero level
targets is acceptable. It names no bank or person (D-40) and carries no example figures (WO-01).

**Client** (`RpRates` and the shared report chrome):
- Render sentence lists with evidence chips, STALE / PARTLY SUPPORTED / NOT CHECKED tags and a
  removed-count line per section. Reuse the news card's `ncdSection` look; do not invent a new
  style.
- Show opinions in a "Views (scored)" table: instrument, view, proved wrong if, by date, value at
  generation.
- Show the red team, PM and chair outputs under "Commentary (not the gate)".
- **Old reports** (no `evidenceGate` field) still render exactly as today, under a banner: "Made
  before the evidence gate (Dec 2026): sentences were not individually checked." Nothing stored is
  rewritten.

**Cost:** expected roughly equal to today's run: the extraction and auditor calls are gone; gate
B, at most one return-the-units call and at most one re-check are added. Not measured. The
estimate (`estimateReport`) must ignore receipts from old-pipeline runs of a gated type (they have
`auditor` / `extract` roles) and fall back to the stated assumption until real gated receipts exist.

**Acceptance tests (overseer writes them first; mock `callAgent` as `tests/newsCard.test.js` does,
plus one real-transport test like `tests/newsCardTransport.test.js`):**
1. A rates sentence with no `basedOn` is removed and counted (`no_evidence`), and its text is
   nowhere in the served report.
2. A figure not in its cited evidence is removed (`figure_not_in_evidence`); "3.5" is supported by
   "+3.50"; a timestamp's digits support nothing (the WO-03 lesson).
3. Gate B sees each sentence with only its own evidence: never another sentence, the title or an
   uncited input.
4. Gate B `NO` → exactly those sentences go to the return-the-units call; the replacements are merged
   at the same position; ONLY the replacements are re-checked; a passed sentence's text is
   byte-identical before and after. A replacement that fails again is removed (`not_supported`).
5. At most one return-the-units round, whatever happens.
6. An opinion without a valid condition (unknown instrument, prediction market, a level off by more
   than 50%, `direction` disagreeing with `target`, the proved-wrong level on the same side as the
   target, a past date, more than 366 days out) is removed with its reason. A valid one is logged to
   `report_opinions.jsonl` with a hash, and `GET /api/research/opinions` reports `intact`.
6b. **A valid forecast whose target is in NO input survives** (target 140 on USD/JPY at 150 with a
   supported rationale); **an invented historical figure in its rationale is removed**
   (`figure_not_in_evidence`), and an opinion left with no surviving rationale is removed
   (`no_supported_rationale`). The shown line is built by code from the fields.
6c. **Catalysts:** a calendar catalyst shows the name and date from its `C#` entry even if the model
   also wrote a different name or date (ignored); a searched catalyst whose cited passage exists but
   does not contain its date is removed (`figure_not_in_evidence`); gate B is shown the whole
   event/date/detail sentence.
7. A report with zero opinions is stored and shown (no quota).
8. `catalysts[].impact` is not in the prompt, the stored report or the renderer.
9. No call with role `extract` or `auditor` is made for a rates report; red team, PM and chair run
   on the gated text and their output is stored under `commentary`; a chair `REVISION_REQUIRED`
   does not hide or block the report.
10. Gate B failing twice (temporary error) → stored, every sentence `not_checked`, banner reason.
11. The real-transport test: every call is on the receipt under its role; **the request `model` of
    the draft, gate B and returned-units calls is `models.sonnetModel()`** (and follows
    `RESEARCH_DRAFT_MODEL` / `RESEARCH_EVIDENCE_CHECK_MODEL` when set), never Haiku; the draft
    request carries `blocked_domains: ["ft.com"]` and no `max_uses`; an ft.com citation supports
    nothing.
12. An old stored rates report (fixture without `evidenceGate`) is served unchanged and renders
    with the banner.
13. The other six types are untouched: their existing tests pass unchanged.
14. No timer, schedule or page-load call is added (D-07).

**Browser check:** a gated rates report from fixtures (labelled fixture data), day and night: chips,
tags, removed counts, the Views table, Commentary, and the old-report banner.

**Not verifiable in the cloud sandbox:** the real model following the sentence JSON shape; whether
search citations line up with sentences in a long report; real cost. After PR 1 merges, **the owner
generates one real rates report on the Mac** and reports what it shows: the receipt, the counts,
and whether too much was removed. PR 2 starts only after that.

### PR 2 — the other six types (macro, fx, thematic, equity, commodities, sector)
The same rules, applied field by field. **Before PR 2 starts, the overseer writes the per-type
field table** (as above for rates) **and shows it to the owner**, using what the real rates report
showed. Known now:
- fx `pairViews[]` → opinions on `M:<pair>`; `cbReactionFunctions[].stance` → explanation sentences
  citing a `W#` passage from the bank's statement; `tradeBarbell` → opinions or removed.
- equity / sector `scenarios` (bear/base/bull EPS and index levels) → opinions where an index is a
  Markets instrument (`M:SPX`); EPS rows have no Markets instrument → removed and counted (D-46).
  `estimates[]` the same way. `unverified[]` stays (it lists what could not be confirmed).
- Hard-fail rules in `qualityGate.js` that are pure code (probabilities summing to 100, dangling
  source ids) still run on the structured parts, and a failing table is removed and counted rather
  than failing the report.

### Scope
In: the orchestrator path for gated types, the rates template, the gates' generalisation, the
opinions log and route, the rates renderer and report chrome, the estimate rule, tests, AGENTS.md,
HANDOFF, DECISIONS. Out: scoring opinions (WO-05), the credit report (WO-06 Part B), the
interrogation chat (it keeps reading the stored report), batch mode beyond "it still runs" (it is
off by default).

## WO-05 — Scoring, lessons ledger, the record · status: queued

Score report opinions and red-team warnings the way idea cards are scored (D-18); build the
lessons ledger already designed in D-14; one organised, append-only record view in the
Journal tab, built for a live demo (D-36).

## WO-06 — Credit · status: PLANNED, not started (D-44). Part A may start once the owner has seen a real news card; Part B waits for WO-04

**Why:** the owner wants credit covered as its own subject: high yield and distressed first,
investment grade too; US, free data; market level and single names (CoreWeave was the spark).

### Part A — credit data in the Markets tab (free, no AI; a Sonnet-sized order)

Add to `server/markets/instruments.js`, in a new group `credit` (move HYOAS, IGOAS, HYG, LQD
into it; keep their ids so the Daily Brief, exhibits and saved ideas still resolve):

- Spreads by rating (ICE BofA OAS series on FRED): BB, B, CCC-and-lower; AAA, AA, A, BBB.
- Effective yield: US high yield, US investment grade.
- Lending conditions: the Fed's loan officer survey (share of banks tightening standards on
  business loans) and the business-loan delinquency rate — both quarterly; label the cadence.
- Price proxies from Yahoo: one leveraged-loan fund, one more high-yield fund.
- Two computed views, labelled computed (like 2s10s): **CCC − BB** (the distress gap) and
  **HY − IG**. Use the existing compare/spread machinery; never fill a missing day.

**Verify before building, on the owner's Mac (the sandbox cannot reach FRED):** each FRED
series id exists and returns data; how much history FRED serves for the ICE BofA series (it
may be limited to a few recent years — if so the 5Y chart option is hidden for them, not
padded). A series that fails verification is left out and named in the PR, never substituted.

Acceptance tests (write first): every new instrument has a source and a unit; a failed series
is `stale` or missing, never invented; the two computed spreads refuse mixed units; the Brief's
five series and `tests/reportExhibits.test.js` still pass with the group change; the news
card's `whatMoved` shows the `credit` group in bp.

Add the credit facts (BB, B, CCC, IG OAS) to `macroContext` so every report's verified block
and the fact check can see them. Cost impact: none.

### Part B — a credit report type in the Research tab (after WO-04)

An eighth report type, `credit`, on the evidence gate from the start. Sections:

1. **Where spreads are** — code-built from Part A (levels, change, the two computed gaps).
2. **What is priced and why** — explanation sentences, cite-or-drop.
3. **Stress and distress** — the CCC tier, lending standards, delinquencies; searched figures
   (default rates, distressed ratio) allowed ONLY with an API-returned passage, labelled
   "searched, not code-verified".
4. **Names in focus** — single issuers the search evidence shows are most discussed or most
   moved (no free feed ranks them; the section says so). Per name: what happened, the debt in
   question, what the evidence says — every sentence cited. No rating, price, coupon or
   maturity appears unless it is in a cited passage. Zero names is a valid result (D-34).
5. **Opinions** — only with evidence, a "proved wrong if" condition scoreable against a
   Markets instrument, and a record entry (the WO-04 / WO-05 rules).

Open design question for the overseer who writes the full order: whether SEC EDGAR's free
company-facts data (debt, cash, interest expense from filings) can serve as code-verified
single-name fundamentals. Verify the endpoint, its terms and its freshness before specifying
it; do not assume. Fixed exhibits: HY vs IG spread; CCC − BB; HYG vs LQD rebased.

---

## When the overseer changes model (D-45)

The owner's allowance of the stronger model is limited. When the overseer and the builder are
the same model, these stay mandatory, because they do not depend on which model runs them:

1. **Tests first, by the overseer session.** The acceptance tests are written and shown to
   FAIL before any build starts, and their header states the contract. The builder may not
   loosen an assertion; it may fix test plumbing and must say so.
2. **Two sessions, never one.** The session that builds does not review its own work. A fresh
   session (same model is fine) reads the diff cold against the work order.
3. **The overseer's checklist, every order:**
   - Re-run `npm test` yourself; confirm the new tests fail on the previous commit.
   - Read every changed line of any gate, check or prompt (not just the summary).
   - Ask of each check: *what wrong thing could still pass?* Try one concrete bad input.
     (2026-11-15: "up 9%" passed on the `09` of a timestamp — found only by trying it.)
   - Ask of each decision in `docs/DECISIONS.md` the change touches: *is it enforced in code,
     or only written down?* (Same day: the Financial Times exclusion was only written down.)
   - Ask of each thing shown to the owner: *did it go through the gate, or around it?*
     (Same day: the top-story reason went around it.)
   - One browser check, both themes. Fixture data is labelled as fixture data.
   - Write down what was NOT verified (live AI, live data) in the PR and in HANDOFF.
4. **Codex reviews every PR** and the author verifies each finding before fixing it.
5. **Spend the stronger model on design while it lasts**: a full work order per session, in a
   fresh session (a long session re-reads its whole history on every turn and costs far more).
   Order of value: WO-04, then WO-06 Part B, then WO-05. Part A and the bulletin removal do
   not need it.
6. **If a model is unsure, it says so and stops** — "not verified" is an acceptable result;
   a confident guess is not (D-02).
