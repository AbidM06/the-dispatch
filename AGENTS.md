# The Dispatch — Project Brief for AI Coding Agents

This file is the single source of truth for **every** AI model working on this repo —
Claude (via `CLAUDE.md`, which imports this file), OpenAI Codex / GPT models, and any
future agent. Keep it current; do not fork a model-specific copy.

## Start here — every session, every model
1. Read this file, then **`docs/HANDOFF.md`** (where the work stands right now), then
   **`docs/DECISIONS.md`** (what was decided and why — do not re-litigate these without
   asking the owner).
2. Run `git log --oneline -15` and `npm test` to confirm the state HANDOFF describes.
3. Tell the owner, in a few lines, where things stand and what you propose to do next —
   **before** changing anything.

## Working protocol (agreed with the owner, Sep 2026)
- **Propose before you commit.** Describe the change and why, ask the owner's clarifying
  questions, and wait for approval. The owner wants to be questioned about what they want
  and why before anything is built. Then implement, commit and push.
- **Branches and PRs.** Never push to `main`. One branch and one pull request per task.
  Name branches by agent: `claude/<topic>`, `codex/<topic>` (or `gpt/<topic>`). Open PRs
  as drafts; the owner merges.
- **Cross-review.** A PR written by one model is reviewed by the other before the owner
  merges it. The reviewer leaves GitHub review comments; the author addresses each one or
  replies why not. The PR description and review thread are how the models communicate.
  **The author requests the review itself** — the owner does not: after opening a PR, and
  again after pushing fixes for review findings, post a PR comment `@codex review` (Claude's
  PRs) so Codex reviews the current head. Codex, on its PRs, asks the owner to relay a
  review request to Claude, or tags it in the PR description.
- **Review etiquette (D-21) — keep reviews short and high-impact.**
  - **Raise only high-impact findings:** a wrong number, date or label shown to the owner;
    hidden or unexpected AI spend; a security hole; a crash in normal use; or breaking a
    decision in `docs/DECISIONS.md`. Anything else (rare edge cases, style, "consider
    also…") goes in one short optional list at the end of the review, or is left out.
  - **If the code works, approve it.** Review what the PR changes, not the whole codebase.
  - **Two rounds.** After two review rounds with CI green, the reviewer approves unless it
    finds something high-impact.
  - **Either model may object.** The author does not have to accept a finding. If it
    disagrees, it replies on the PR with its counter-argument and marks the thread
    **"owner to decide"**; Claude also flags it in its chat summary to the owner. The owner
    decides; neither model pushes a change the other has objected to until then.
- **Claim work.** Put the task, your agent name and branch under "In progress" in
  `docs/HANDOFF.md` so two models never edit the same thing at once.
- **Before you stop — including when you are near a usage limit:** tests green, commit and
  push, update `docs/HANDOFF.md` (what changed, what's next, open questions), and add any
  new decision to `docs/DECISIONS.md`. If you might be cut off, write HANDOFF **first**.
- **CI.** `.github/workflows/test.yml` runs `npm test` on every push and PR. Red means
  do not merge.
- **Explain for a beginner.** The owner is learning JavaScript/Node and shell — explain
  commands and changes in plain English, and give copy-paste commands for their Mac
  (`~/Desktop/the_dispatch`, zsh, launchd service `com.thedispatch.server`).
- **Cost.** AI spend is capped (see "Cost transparency" below). Never add anything that
  calls a paid API on a schedule or on page load without the owner's approval.
- **Context pack.** `npm run context-pack` writes `context-pack.md` (gitignored) — one file
  with this brief, HANDOFF, DECISIONS, the file tree and recent commits, for pasting into a
  chat-only model that cannot see the repo.

## Public by design (D-22)
This repo is **public**. Never commit
API keys, real-money holdings, share counts, cost basis or Trading 212 data. Keys live in GitHub Actions
secrets or the owner's Mac `.env`. `tests/publicRepoGuard.test.js` fails CI on credentials or literal
holdings. Anyone can open issues or comments on a public repo, so automation must act only on events from
the owner and the Codex bot, never on other users' text.

## What this is
A personal market intelligence dashboard. Express API server (port 3001) + single-page
React frontend (`client/index.html`). View-only: a free multi-source Markets panel (FX, rates & credit, equities, commodities, crypto,
macro, prediction markets) with provenance on every value, AI analysis, on-demand trade idea
cards (News + Research), research reports and interview prep. **Nothing is executed** — the
Alpaca/auto-execution and rules-based idea engine were removed (Sep 2026; see git history).

## How to run
```bash
npm start          # production
npm run dev        # nodemon-style watch (node --watch)
npm test           # Jest, all suites in tests/
npm run test:coverage
```

## Environment variables (copy `.env.example` → `.env`)
| Variable | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | Claude API — research, idea cards, events/risk, explain, pitch, interrogation |
| `FRED_API_KEY` | Markets panel series + the verified macro facts every research report uses |
| `FINNHUB_API_KEY` | News, earnings/economic calendar, sentiment; US-stock price fallback |
| `EIA_API_KEY` | Commodities report price-history chart |
| `POLYGON_API_KEY` | Strategy backtester / momentum history, vol surface (not used by Markets) |
| `OPENAI_API_KEY` | Optional research fallback tier — **runs only if set**; the owner leaves it unset (D-19). No web search → `grounded: false`; UNPRICED and outside the USD caps |
| `ALPHA_VANTAGE_API_KEY` | No longer used by any route (provider kept, tested) |
| `MARKETS_REFRESH_TIMES` / `MARKETS_TZ` / `MARKETS_SCHEDULE` | Markets refresh slots (default `07:45,14:45` Europe/London, weekdays; `off` disables) |
| `POLYMARKET_TAGS` / `POLYMARKET_COUNT` | Prediction markets shown (default economy,geopolitics / 4) |
| `SONNET_MODEL` | The Sonnet every Sonnet job uses — research pipeline, chat, idea cards (default `claude-sonnet-5-5` since 2026-09-29, D-17; set `claude-sonnet-5` to switch back) |
| `IDEAS_MODEL` | Model for idea cards (default: `SONNET_MODEL`) |
| `NEWS_CARD_MODEL` / `NEWS_CHECK_MODEL` | News card writer / evidence check (default: `SONNET_MODEL`; the check stays on Sonnet, D-43) |
| `NEWS_CHECK_RETRY_MS` / `NEWS_CARDS_PATH` | Pause before the evidence check's single retry (default 60000) / the append-only card file (default `data/news_cards.jsonl`) |
| `PORT` | Default 3001 |
| `LOW_COST_MODE=true` | Disables all AI calls (research returns 503 `available: false`) |
| `ANTHROPIC_DAILY_CAP` | **USD** cap per UTC day, measured from real usage (default $5; 0 = off) |
| `ANTHROPIC_MONTHLY_CAP` / `_MODE` | **USD** cap per UTC month (default $20) — `warn` (default: banner + confirm warning, never blocks) or `block` |
| `RESEARCH_CONFIRM_ABOVE_USD` | Manual refreshes estimated above this need `confirm: true` (default 0 = always) |
| `RESEARCH_BATCH` / `BULLETIN_SCHEDULE` / `AI_REFRESH_SCHEDULE` | Scheduled AI jobs — **all off by default**; `on` to schedule |
| `RESEARCH_BATCH_TIME` / `RESEARCH_BATCH_TYPES` | When `RESEARCH_BATCH=on`: 06:40, all seven types |

---

## Architecture

```
client/index.html          Single-file React app (createElement, no JSX build)
server/index.js            Express entry point — mounts all routes
server/routes/
  markets.js               GET /api/markets | POST /api/markets/refresh | GET /api/markets/history/:id (tf 1d|1h|1y|5y) | GET /api/markets/compare | GET /api/markets/curve | GET /api/markets/macro[/:id]
  ideas.js                 POST /api/ideas/news | POST /api/ideas/research | GET /api/ideas | DELETE /api/ideas/:id
  journal.js               GET /api/journal | GET /api/journal/:id | GET /api/journal/:id/chart | POST …/:id/{watch,pitch,manual-price} — append-only
  portfolio.js             GET /api/portfolio — T212 holdings + P&L computation
  events.js                GET /api/events  |  POST /api/events/refresh
  risk.js                  GET /api/risk    |  POST /api/risk/refresh
  explain.js               GET /api/explain/:ticker — per-ticker AI narrative
  thesis.js                POST /api/thesis — thesis evaluation
  scenario.js              GET /api/scenario — seeded P&L scenarios
                           POST /api/scenario/custom — custom shock with factor decomp
  import.js                POST /api/import/t212  — Trading 212 CSV → portfolio_snapshot.json
                           GET  /api/import/status
  news.js                  GET /api/news — market headlines + economic calendar (`?refresh=1` = the REFRESH
                           button: refetch Finnhub unless < 60 s old; `fetchedAt` = when the headlines were fetched)
                           GET /api/news/calendar — earnings + economic events
                           GET /api/news/:ticker — company news + sentiment
                           POST /api/news/card | GET /api/news/cards | GET /api/news/cards/:id — news cards (WO-03)
server/providers/
  macroContext.js          Cross-asset fact layer — 11 free FRED series with per-fact
                           provenance; feeds EVERY research report. Also derives the
                           labelled Fed policy-path proxy (DGS2 − DFF).
  claudeTransport.js       THE single exit for Messages API calls — prices every call, records
                           spend, attributes it to the open cost receipt, batch mode
  aiCost.js                USD prices, persistent spend ledger (data/ai_spend.json), receipts,
                           refresh estimates
  anthropicBatch.js        Message Batches API — 50% rate (used by claudeTransport in batch mode)
  alphaVantage.js          Unused since the Markets panel (kept + tested)
  polygon.js               Free-tier /v2/aggs — strategy backtester / momentum history, vol surface
  fred.js                  Rates and history — getAllRates(), getRecentHistory()
  anthropic.js             fetchAllAnalysis(), fetchTickerExplain(), callClaude(), fetchResearchReport()
  finnhub.js               News, earnings calendar, economic calendar, sentiment
  budget.js                USD caps over the spend ledger + auto API-fallback state machine
server/markets/            instruments.js · sources.js · service.js · views.js · calendar.js — free Markets data + provenance
server/ideas/              generator.js · store.js — on-demand idea cards (every one logged to the Journal)
server/inputs/registry.js  the one registry of citable inputs (N#, M:ID, C#, REPORT/SRC-xxx, F:key) shared by idea and news cards
server/news/               card.js · gates.js · store.js — news cards: writer, gate A (code), gate B, append-only store
server/journal/            store.js · migrate.js — append-only trade Journal (stage 1)
server/research/           five-agent pipeline — see "Institutional Research" below
server/jobs/
  marketsScheduler.js      Markets refresh, weekdays 07:45 + 14:45 UK, one catch-up after sleep
  researchBatchJob.js      opt-in (RESEARCH_BATCH=on): 06:40 full pipeline per type, every call batched
  bulletinScheduler.js · aiRefreshJob.js   opt-in (BULLETIN_SCHEDULE / AI_REFRESH_SCHEDULE=on)
server/cache.js            In-memory TTL cache singleton
server/retry.js            withRetry(), fetchWithTimeout(), isRetryable()
server/schemas/index.js    Zod schemas — validate() wrapper
server/analytics/
  narrativeEngine.js       Deterministic fallback narrative (no AI)
server/importers/
  t212.js                  Trading 212 CSV parser
server/engine/
  glossary.js              80+ trading terms across 7 categories with definitions,
                           examples, Islamic notes, and S&T interview angles
server/routes/
  glossary.js              GET /api/glossary — full glossary
                           GET /api/glossary/term-of-the-day
                           GET /api/glossary/categories
                           GET /api/glossary/category/:cat
                           GET /api/glossary/search?q=
                           GET /api/glossary/:slug
seeds/fallback.js          Legacy seed data — still read by aiRefreshJob / scenario (see "Known seed usage")
data/                      portfolio_snapshot.json lives here (gitignored)
```

---

## Markets panel — data sources & provenance (`server/markets/`)
- `instruments.js` — the universe; each instrument lists sources in fallback order.
- `sources.js` — adapters, all free: **Yahoo Finance** chart API (unofficial, no key; primary
  for FX, yields ^TNX/^TYX, ETFs, indices, futures, stocks, crypto), **FRED** (daily/monthly
  series + `last_updated` release time), **Finnhub** `/quote` (US-stock fallback), **Frankfurter**
  (ECB reference FX fallback), **Polymarket** Gamma/CLOB (top economy/geopolitics events).
- Every quote: `value, change, changePct, asOf, releasedAt, cadence, source, sourceDetail, sourceUrl`.
- `service.js` — `refresh(trigger)` (dedupes concurrent calls), persists
  `data/markets_snapshot.json`, carries forward the last value **flagged `stale`** if every
  source fails, and still writes the legacy `snapshot:rates` / `snapshot:data` cache keys
  (nothing reads them now that the Daily Brief reads the snapshot directly, D-29; they stay only until `writeCompatCache` is deleted). Events, Risk and the AI-refresh fallback read
  `markets.narrativeContext()` — straight from the snapshot, so a carried-forward rate keeps
  `stale` / `staleSince` and the no-AI cards say STALE (D-30). Freshness is **measured** from the
  print time (≤2 min Real-time, ≤30 min Delayed ~N, else Last trade; FRED = Daily close / Monthly)
  and `GET /api/markets` **re-grades exchange prints against now** (`ageFreshness`, pure) —
  a 14:45 print is not "Real-time" at 17:00.
- `jobs/marketsScheduler.js` — in-process weekday slots at 07:45 (pre-LSE) and 14:45
  (post-NYSE-open) London, DST-safe via Intl. Each slot runs once, keyed `YYYY-MM-DD@HH:MM`
  in `lastScheduledDate`; asleep through several slots → ONE catch-up for the latest.
  Marks the slot done even on failure. A bare-date marker (pre-slot format) means "day done".
- **Compare / overlay** (D-28): `GET /api/markets/compare?ids=A,B[,C,D]&tf=1d|1y|5y&mode=rebased|spread` plots 2–4 fixed instruments on SHARED dates only — a day missing from any series is dropped and counted, never filled or interpolated. `rebased` sets each series to 100 on the first shared day (refused if a start value is ≤ 0); `spread` is A − B, allowed only for two series in the same unit (rates/credit/macro in %, or WTI vs Brent in USD/bbl). Prediction markets are not comparable. Free sources only, no AI. 1Y/5Y are daily bars (Yahoo `range=1y|5y`, FRED trimmed to the window). Each series is cut to the selected window (6M/1Y/5Y) regardless of the source's own default. Series colours are `--cmp-1..4` (validated palette slots, colour follows the picker slot).
- **Yield curve + macro views** (D-28, PR 3; `markets/views.js`, free FRED only, no AI): `GET /api/markets/curve` returns the US Treasury constant-maturity curve (FRED DGS1MO..DGS30) for the latest complete date and 1 week / 1 month / 1 year earlier, each on the date it is really from (latest date on or before the target with EVERY plotted maturity — a holiday falls back to the previous real print, never an invented one); a maturity FRED does not return is named in `missing` and left out (fewer than 4 → 502); 2s10s / 3m10y / 5s30s are computed from the same observations (bp) and labelled computed. `GET /api/markets/macro` lists the catalogue; `GET /api/markets/macro/:id?range=1y|5y|10y` returns CPI / core CPI / PCE (YoY), unemployment, payrolls (monthly change), real GDP growth, fed funds. Each print is paired with its publication date = the first FRED release date AFTER its period ended (`pairReleaseDates`; an inference from the release calendar, stated in the response; revisions are not tracked). If the release calendar fails the series still plots with `release.available: false`; the daily fed-funds series has no release dates. The client draws the curve with Recharts (maturities evenly spaced) and each macro series with Lightweight Charts.
- Routes: `GET /api/markets` (never fetches unless no snapshot exists), `POST /api/markets/refresh`
  (manual; ignored if <60 s since last), `GET /api/markets/history/:id?tf=1d|1h`, `GET /api/markets/status`.
- UI: MARKETS tab (table ↔ chart grid, click a row for its chart; TradingView Lightweight
  Charts 4.2.3 from jsDelivr, Apache-2.0 — keep the attribution logo).

## Daily Brief (`routes/brief.js`, Desk tab) — D-29
- Read-only, no AI, never fetches. Reads `markets.getSnapshot()` directly for US10Y, REAL10, BEI10,
  HYOAS and T10Y2Y (not the legacy `snapshot:rates` key — it drops `stale`).
- Each row: current, previous value, delta in bps (against the quote's own previous close/observation),
  signal, `asOf`, source, link, `stale`. A series Markets lacks is `available: false` — never back-filled.
  Regime, drivers and prose use only the series that exist: each `whyItMatters` sentence is built from
  figures that were fetched, and it is `null` when none applies AND a series is missing — so it never
  says "no stress signals" on partial data.
- No snapshot (or none of the five series) → 503 `available: false` + reason; the Desk tab shows it.
- `nextEvent` is the soonest entry in the stored FRED economic calendar (D-31, below): `{available: true, date, name,
  previous[], source, stale, missing[]}`, or `{available: false, reason}` — no calendar stored, or nothing in the next 90 days.
  There is no "actionable setup" and no holdings talk. `tests/brief.test.js` guards all of this.

## Economic calendar (`server/markets/calendar.js`) — D-31
- **Free FRED data, no AI, no typed-in dates (D-02).** Each release is found by its **name** in FRED's release list
  (`Consumer Price Index`, `Employment Situation`, `Personal Income and Outlays`, `Gross Domestic Product`),
  then `release/dates` is asked for dates from today onward **including dates with no data yet** (that is what makes them
  upcoming). A release FRED does not have is listed in `missing` and said on screen ("not listed by FRED: ...") — never filled in.
  **FOMC decisions are deliberately NOT mapped:** FRED's `FOMC Press Release` is daily policy-rate data whose calendar lists ordinary
  days, so it would label them "FOMC decision" (Codex review of PR #11); it is always reported as missing and never requested. Revisit
  only with a decision-specific schedule. FRED has no release times or consensus, so none are shown.
- The SOONEST date of each event carries the **previous reading** (real FRED figures with their period, e.g.
  `CPI inflation (YoY) 2.9% (2026-09)`); later dates carry none (they will follow newer data). It is read **as FRED knew it the
  day before that release** (`fredObservations(..., { realtime })`, i.e. `realtime_start=realtime_end=` that day, or today if the
  release is further off), so a refresh that runs after the release has landed (the afternoon refresh on release day) still shows
  the print BEFORE it, never the one just published.
- **Refreshed with every Markets refresh** (`jobs/refreshMarkets.js`, free) and stored in `data/economic_calendar.json`
  (gitignored; memory-only in tests unless `CALENDAR_PATH`). Page loads only READ it (D-09). A failed refresh keeps the last
  good copy; a copy older than 3 days is shown flagged stale. Needs `FRED_API_KEY`.
- Read by `GET /api/news/calendar` (`economic`, `economicSource: live|stale|unavailable`, `economicMissing`, `economicNote`),
  `GET /api/news` (`economicCalendar`), the Daily Brief's `nextEvent` and **idea generation** (`routes/ideas.js::currentCalendar()` → the
  `C1..` catalyst citations; publisher "FRED release calendar", link = the release page; a calendar older than 3 days is tagged STALE in the
  prompt line, on the citation and — if cited — as a card warning; the old `news:economic-calendar` cache key is gone). Finnhub's economic calendar (paid, always empty)
  is no longer called; `finnhub.getEconomicCalendar` stays in the provider, unused. The Finnhub EARNINGS calendar is unchanged.

## Trade idea cards (`server/ideas/`, `routes/ideas.js`)
- On-demand only: `POST /api/ideas/news {headlineId?}`, `POST /api/ideas/research {reportId|type}`;
  `GET /api/ideas`, `DELETE /api/ideas/:id`. One `callAgent("ideas")` call, **no web search**.
- The model only sees supplied inputs (headlines N#, market lines M:ID, calendar C#, report +
  SRC-xxx) and must cite them; citations are resolved server-side so links are never invented.
  Level consistency + distance-from-price warnings; long text is clipped, not rejected.
- No direction/universe restrictions (user choice). Saved to `data/idea_cards.json` (gitignored).

## News card (`server/news/`, `routes/news.js`) — WO-03 (D-35, D-38, D-41, D-43)
- **Button-driven only**: "Explain" on a headline → `POST /api/news/card {headlineId}`; "Explain top story" →
  `{top: true}`. `GET /api/news/cards` (newest first) and `GET /api/news/cards/:id` read the store (no AI; the News
  tab loads the list on open). No route edits or deletes a card. Routes sit before `/:ticker`. POST is behind `requireWriteAuth`.
- **The card explains; it never recommends (D-41).** Trade opinions still come only from "generate idea".
- **Graph**: inputs (code) → writer (`callAgent("newscard")`, Sonnet, web search on, **no `max_uses`**, JSON only) →
  gate A (code) → gate B (`callAgent("newscheck")`, Sonnet — not Haiku — no search) → merge + store (code). Both calls run
  inside one `transport.runWithContext({ receipt })`; the receipt is stored on the card.
- **Inputs** (`server/inputs/registry.js`, shared with idea cards — the idea prompt and its `basedOn` entries are unchanged):
  headlines `N#`, Markets lines `M:ID` (rates also carry the move in bp), stored FRED calendar `C#`, verified macro facts
  `F:key` (`macroContext`), and web-search sources `W#`. Each id has an evidence TEXT (its registry line) that the gates read.
- **`W#` = the passage the API returned.** The writer's text blocks carry `citations` of type `web_search_result_location`
  with `cited_text` (up to ~150 characters of the page, per the API docs); that passage is the only evidence a `W#` has. A
  citation with no `cited_text`, or index-only `(cite index=…>` markup (the search result's page text is `encrypted_content`,
  unreadable), gives a `W#` with no passage: a sentence resting only on such a source is removed as
  `search_evidence_unavailable`. The writer's own prose is never evidence. `callAgent(..., { withContent: true })` returns
  `{ text, content, stopReason }` so the card can read those blocks; every other caller still gets plain text.
- **Gate A (code, `news/gates.js`)**, per sentence: every `basedOn` id must exist (`unknown_source`); no id and no
  citation → `no_evidence`; a `sentiment` sentence must cite a measured input — today a `predictions`-group market line
  (`sentiment_needs_measured_input`); every figure (numbers and ISO dates; tenor labels such as "10-year" are names, using
  `factCheck`'s NUMBER/TENOR/ISO_DATE) must appear in the evidence text of one of its cited inputs (`figure_not_in_evidence`;
  sign is ignored, "3.5" matches "+3.50"). A sentence citing a STALE input is kept and tagged `stale`.
- **Gate B**: one call. The prompt lists each surviving sentence (`whatHappened` included) as `[S<n>] text` followed only by
  ITS OWN cited evidence text — never the card, other sentences, uncited inputs or removed text. Reply
  `{verdicts:[{id, verdict: SUPPORTS|PARTLY|NO, recommendation, reason}]}`. `NO` → removed (`not_supported`);
  `recommendation: true` → removed (`recommendation`); `PARTLY` → kept, tagged `partly_supported` with `checkReason`.
  No verdict for a sentence → `not_checked`. A temporary error (429/529/5xx/timeout) is retried ONCE after
  `NEWS_CHECK_RETRY_MS`; if it still fails the card is stored with every sentence `not_checked` and `check.reason` (banner).
- **Code-built sections**: `whatMoved` — per group (rates, credit, fx, equities, commodities, crypto) the top 3 moves since
  previous close from the Markets snapshot (rates/credit in bp, others in %), with source, time and STALE; `whatToWatch` — up to
  3 stored-calendar events within 14 days with their previous reading. No model writes either.
- **Top story**: the writer returns `selection {ref, reason, basedOn}`; a `ref` that is not a loaded headline → 503. The prompt
  names the previous card's story; code refuses (503, nothing stored) a repeat of it unless `selection.newDevelopment` cites an
  input dated AFTER the previous card (a later headline or a later market observation). That is all code can enforce about
  "new and material".
- **Failure (D-02, D-19)**: AI off, budget refusal, writer error or unreadable JSON → 503 `available: false` + plain reason,
  nothing stored, gate B not called. A refusal that comes AFTER an AI call already ran (repeated top story, unreadable JSON,
  save failure) also carries `cost` — that attempt's receipt — and the News tab shows it in the unavailable box ("COST OF THIS
  ATTEMPT"), so spend is never invisible. A refusal before any call has no `cost`.
- **Card**: `{ id, headline{text,source,url,publishedAt,newsId}, whatHappened[], whatMoved[], whyItMatters[], sentiment[],
  whatWouldChangeIt[], whatToWatch[], removed{total, byReason}, check{status, reason?}, noExplanation, receipt, hash,
  integrity, generatedAt }`; sentences `{ text, basedOn[{ref,label,url,publisher,publishedAt,passage?}], tags[], checkReason? }`.
  No surviving `whyItMatters` → `noExplanation: true` ("No explanation met the evidence bar") and the code sections still show.
- **Store**: append-only `data/news_cards.jsonl` (gitignored; memory-only in tests unless `NEWS_CARDS_PATH`), one line per
  card with a SHA-256 hash (sorted keys, like the Journal) → `integrity: intact | MODIFIED` on read. Removed sentences are kept
  in the file with their reasons for audit; the routes serve only their counts (D-33).
- Client: NEWS CARDS panel on the News tab (`NewsCardsPanel`, `NewsCardView`, `.ncd-*` CSS on the `.idc*` frame, `RpCostReceipt`).
  Tests: `tests/newsCard.test.js` (contract, mocked `callAgent`) and `tests/newsCardTransport.test.js` (real transport, receipt,
  `W#` passages, top-story rule, no-scheduler guard).
- **Financial Times content is never used (D-38).** The search tool is sent `blocked_domains: ["ft.com"]`; a search citation from
  ft.com is registered with no passage (so it supports nothing); an FT headline is not offered to the writer and is refused as the
  story (422 `available: false`). **Market freshness is aged against now** (`markets.ageFreshness`) before the evidence lines and
  chips are built, so an hours-old print is never handed to the writer or the checker as "Real-time" (Codex review of PR #19).
- **The top-story reason is a gated sentence too.** The writer's `selection.reason` is never stored or shown as written: it becomes the
  one sentence of section `whySelected` ("Why this story"), passes gate A and gate B or is removed and counted. Only the top-story
  button produces it.

## Trade Journal (`server/journal/`, `routes/journal.js`) — stages 1–2 of 3 (D-14, D-16, D-18)
- **Every generated idea is logged automatically** by `ideas/generator.js` before it is
  returned (a failed write adds a warning to the card — never silent). Ideas created before
  the Journal existed are backfilled at server start (`journal/migrate.js`), flagged
  `backfilled`; `DELETE /api/ideas/:id` logs the card first and refuses if it cannot.
- **Append-only** `data/journal.jsonl` (gitignored; memory-only in tests unless
  `JOURNAL_PATH`). Events: `idea_logged` (frozen copy + SHA-256 `ideaHash`; reads report
  `integrity: "intact" | "MODIFIED"`), `watch`, `pitch` (`beforeReveal`), `manual_price`.
  There are **no edit or delete routes**; dismissing an idea card does not touch the Journal.
- **Reference price** = the Markets value on the card at generation, with source, time,
  link and an explicit `status`: `ok` · `stale` (flagged by Markets, or > 5 days old for
  daily/intraday quotes — monthly series are only stale when Markets flags them) ·
  `missing` (instrument not in the snapshot) · `unknown` (backfilled, freshness not recorded).
  A manual price is a separate event and never replaces it.
- **Horizon** bucketed from the card's text by the longest duration named (every
  number–unit pair is read, so "2 weeks to 3 months" is 3 months): tactical ≤14d, swing ≤93d,
  strategic ≤366d, else `undeclared` (never guessed).
- Routes: `GET /api/journal?watched=&origin=`, `GET /api/journal/:entryId`,
  `POST /api/journal/:entryId/{watch,pitch,manual-price}` (auth). No AI, no cost.
- **Idea price chart** (D-28, PR 2): `GET /api/journal/:entryId/chart` returns real daily prices (the Markets history; shortest of 6M/1Y/5Y covering the idea's age plus ~a month, Polymarket via the card's saved `marketHistory`) plus the idea's own entry zone / target / stop. The history is cut to the labelled window (`trimToRange`) for every provider. The Journal entry draws them as labelled lines (`MarketChart` with `fetchUrl`; autoscale keeps every level visible). Read-only — no AI, no write; never rendered for a sealed idea ("My pitch first"). A missing level is a 422, never drawn as zero.
- Client: JOURNAL tab (filters, ★ watch, reference badge, frozen idea, pitches, manual
  price). "My pitch first" mode seals each new idea card until the owner writes a pitch
  (saved `beforeReveal: true`) or skips — in the Journal too; mode + sealed ids live in localStorage.
- **Stage 2 — tracking & scoring** (`journal/tracker.js`, D-18). Runs after every Markets
  refresh — all refreshes go through `jobs/refreshMarkets.js` (never call `markets.refresh()`
  directly) — and every Journal response resolves results via `tracker.trackingFor()`. It uses free daily history (Yahoo OHLC; FRED closes-only, labelled).
  No AI. Rules: tracking starts the day AFTER generation; the newest bar of each series is
  not scored while recent (< 4 days — it may still be trading; an older final bar is a
  completed terminal bar and is scored); **entered only when price trades in
  the entry zone** (fill = midpoint), at any time within the horizon, else `never_entered`;
  closes at target / stop (gap → the open) / horizon expiry (that day's close); a day touching
  both levels — or the fill day touching either — is `uncertain`, no R. 1R = |entry − stop|.
  Undeclared horizon → **assumed 91 days**, labelled (a declared one of any length is honoured).
  If the history cannot cover the idea's period (starts too late, a gap > 10 days — 45 for
  closes-only series — or stops before the horizon ends) the result is `unavailable`, never
  asserted. The Journal's `outcome` event wins over the derived file (a lost file is rebuilt
  from it, not recomputed). Dynamic markets (Polymarket) keep their history source on the
  card (`marketHistory`) so they can be priced after leaving the snapshot. Benchmark: S&P 500 index (^GSPC price, no
  dividends) from the fill close (stored as `spxAtFill`, since history only reaches ~6 months)
  to the exit close; if either close is unavailable the outcome waits (`benchmarkPending`). State is incremental in
  `data/journal_tracking.json` (gitignored); a final result is also appended to the Journal as
  one `outcome` event. `GET /api/journal` returns `tracking` per entry and `stats` (win rate
  and R over closed ideas; uncertain, never-entered and fill rate reported separately).
- **horizonDays**: the idea prompt now asks for the holding period as a number of days; the
  Journal uses it (`horizon.source: "declared"`) and only parses the text for older cards.

## Cross-asset context layer — read this before touching research prompts

`server/providers/macroContext.js` is the single fact source for **every** report type.

The failure it fixes: report types used to fetch only their own data. Commodities got
oil, macro got a rates history, and equity got five spot rates and nothing else. An
equity report therefore could not see crude or the policy path, so it could not reason
about the two channels that drive equities hardest — energy costs into margins, and real
yields into multiples. The model was not ignoring the macro picture; the macro picture
was never in the request.

`getMacroContext()` fetches 11 free FRED series in parallel — rates, credit, Brent, WTI,
VIX, EUR/USD — and returns each as a **Fact** carrying its own `source`, `seriesId` and
`asOf` (the observation date, not the fetch time — a Friday close served on Monday must
read Friday). Per-series failures are tolerated and named in `missing`, so "not fetched"
stays distinguishable from "fetched as zero".

**Freshness (D-20).** FRED's daily oil series is *published weekly*, so its latest value can be
a week old — a macro report once anchored on $114.89 Brent while the market traded ~$99.
So: every report first refreshes Markets (`jobs/refreshMarkets.js`, free); `getMacroContext()`
overlays a NEWER, non-stale Markets price for the same thing (Brent, WTI, 10Y, EUR/USD — see
`MARKETS_EQUIVALENT`, with a sanity bound against unit mismatches), labelled with its own
source/time and the FRED value it `replaced`; and any figure older than 2 trading days (weekends and US holidays excluded — the
Fed's calendar for rates/credit/FX, NYSE's for oil/VIX) is
`stale` — the prompt says it is the last known value and asks for a search, the box shows a
STALE badge, and the fact check never judges a claim against it. The FRED ctx is cached; the
overlay is applied at read time and never mutates the cache.

`toPromptBlock()` renders those facts as a VERIFIED MARKET DATA block and tells the model
not to search for figures it has already been handed. That is both an accuracy win (no
fabricated spot prices) and a cost win (fewer web_search calls).

**Fed policy path is a labelled proxy, not a probability.** There is no free, documented
API for CME FedWatch, so the codebase does not pretend to have one. `derivePolicyPath()`
computes 2Y UST minus effective fed funds (DGS2 − DFF) and reports a DIRECTION with a
±25bp neutral band. Every field says it is a proxy and the prompt forbids restating it as
market-implied odds. Do not relabel this as a probability.

## No fabricated fallbacks — deliberate

`server/routes/research.js` used to carry six hand-written "deterministic" reports served
whenever AI generation failed. They read exactly like live research and every figure was
hardcoded; the commodities seed asserted a Strait of Hormuz closure with a 17mb/d supply
shock that had never happened.

They are gone and must not come back. On failure the route returns HTTP 503 with
`available: false`, the reason, and the timestamp of the last successful run; the client
renders an unavailable panel. A report that invents a crisis is worse than no report.
A test asserts the seed builders stay deleted.

The same rule now covers most surfaces (ported from the external review on
`claude/relaxed-brown-8q5ynd`): `/api/macro/view` and `/api/macro/clients` return 503
`available: false` (their fallbacks invented a Fed level, a trade idea and catalysts, and the
old `rateVal()` fed the live model hardcoded rates labelled as FRED); the no-AI
`narrativeEngine` describes only fetched, dated FRED figures (no events, no back-filled
defaults, no seed rates — with no data it returns empty arrays); the Events/Risk routes
never serve the old seed stories; the Morning Bulletin returns 503 `available: false` + reason when the AI fails (D-24; no canned analysis); the economic calendar has no hand-typed dates
(`economicSource: "unavailable"` when Finnhub's paid endpoint refuses); and AI prompts
carry no fixed topic list or event-laden worked examples. `tests/reviewFixes.test.js`
guards all of this, plus the bulletin notification (execFile + argv — AI text never
becomes shell or AppleScript source).

### Known seed usage (not yet compliant with D-02 — being audited)
- (`server/routes/brief.js` was fixed in D-29 — it reads only the Markets snapshot; see
  "Daily Brief" below. A test fails if it imports seeds again.)
- `server/jobs/aiRefreshJob.js` — `WATCHLIST_SEED` when no snapshot (opt-in job only).
- `server/routes/scenario.js` — seeded positions when no T212 snapshot (labelled; key decision
  15 at the end of this file).

Reports also carry `grounded`. The OpenAI fallback tier has no web_search, so anything it
produces comes from training data — that path sets `grounded: false` and the client shows
a warning rather than presenting the output as searched.

## Equity report schema — why it has a scenarios block

Every other report type had a risk or scenario container; equity had none. Its only risk
surface was a one-sentence `keyRisk` per sector, so the model had nowhere to write a
stress test even when the macro context called for one. Absent fields produce absent
analysis.

The schema now requires `crossAssetContext` (energy / rate / policy / volatility
channels, each with a severity), `rateSensitivity`, `scenarios` (bear/base/bull with EPS
and index outcomes), `risks[]`, `invalidation`, `estimates[]` and `unverified[]`.

Placeholder values in the prompt are type descriptors (`"<percent>"`), never worked
examples. The old template read `"<e.g. 46% of index EPS growth>"` and reports reliably
came back asserting exactly 46%. Do not reintroduce concrete example figures.

`estimates[]` is the model declaring which figures are its own forecasts rather than
measured data; the client renders it as a separate table. `unverified[]` is what it could
not confirm — surfacing that is the point, not a defect.

## Research batching
**Off by default** (owner's choice: reports are generated on demand; `RESEARCH_BATCH=on` enables).
`server/jobs/researchBatchJob.js` runs `routes/research.generateReport(type, "", { batch: true })`
for each type in `RESEARCH_BATCH_TYPES` (default all seven) at `RESEARCH_BATCH_TIME` (06:40).
That is the SAME five-agent pipeline the Research tab uses — it used to batch bare drafts
and cache them, so morning reports skipped every reviewer and never reached the report
store the idea button reads. In batch mode `claudeTransport` sends each call as a
one-request Message Batch at 50%; stages still run in order, and any call a batch fails
to deliver is re-sent synchronously. Batching affects cost only, never availability or QA.
Receipts mark batched calls, and estimates ignore batched runs (they'd understate a manual refresh).

Interactive paths (refresh, explain, idea cards, interrogation) stay synchronous — batch
latency is measured in minutes.

**Prompt caching was evaluated and deliberately not added.** A cache entry is readable only
after the first request begins streaming, so the three reviewers — which run in parallel —
cannot read each other's prefix; only the chair runs afterwards. The net saving is well
under a cent per report and parallel writes would pay the 1.25x write premium for nothing.
Revisit only if the reviewers become sequential.

## Cache strategy
Routes that use `resolveWithFallback(key, fetchFn, ttl, fallback)` (currently `news.js`) resolve:
1. Warm cache → serve immediately (no fetch)
2. Live fetch → cache it
3. Stale cache (expired but present) → serve with `stale: true`
4. The route's fallback — for news this is an **empty list**, never invented content.

`seeds/fallback.js` still exists and is **still read** by a few paths — see "Known seed
usage" below. Under D-02 no seed value may be presented as current data; removing the
remaining uses is tracked in `docs/HANDOFF.md` (data-accuracy audit).

TTLs:
- FRED data (Brief/correlations): 60 min (`CACHE_TTL_FRED` env override)
- Markets snapshot: persisted; refreshed 07:45 + 14:45 UK weekdays or manually. Chart history cached
  60 min (daily) / 15 min (hourly) server-side, and per session client-side.

---

## Cost transparency, budget and API fallback
Every Messages API request goes through `providers/claudeTransport.js`. Do not add a second
`fetch` to api.anthropic.com — it would be unpriced, unbudgeted and missing from receipts.
- **Pricing** (`providers/aiCost.js`): USD from the response's own `usage` — input, output,
  cache write (1.25x) / read (0.1x), `server_tool_use.web_search_requests` ($10/1k), batch 50%.
  `PRICES` + `PRICES_CHECKED` are Anthropic list prices; update both together. A model not in
  the table is recorded as UNPRICED (e.g. the OpenAI tier) — counted, never costed at $0.
- **Ledger**: `data/ai_spend.json` (gitignored), per UTC day/month; survives restarts.
- **Receipts**: `transport.runWithContext({ receipt, batch, role }, fn)` uses AsyncLocalStorage,
  so every call inside — including the draft via `anthropic.js` — lands on the receipt under
  its role. The orchestrator stores it as `report.meta.cost`; the client shows it (`RpCostReceipt`).
- **Nothing spends on a schedule.** `server/index.js` starts the three AI jobs only when
  their flag is `on`; every GET that could call AI is read-only or button-triggered.
- **Budget** (`providers/budget.js`): `ANTHROPIC_DAILY_CAP` / `_MONTHLY_CAP` are **dollars**
  checked against the ledger before each call. Daily ($5) is always a hard stop (runaway
  guard); monthly ($20) is `warn` by default — `getStatus().monthly.overCap` drives a banner
  and the refresh confirm warns when a run would cross it. (It used to count calls, and `parseInt(undefined)
  ?? 5` made an unset cap NaN = off.) A budget error never escalates to the OpenAI tier.
  One call can overshoot a cap by its own cost — there is no pre-reservation of a guess.
- **Refresh estimate**: `GET /api/research/report/estimate` averages recent synchronous
  receipts for that type, or states `basis: "assumption"`. `POST /report/refresh` returns 409
  `confirmation_required` unless `confirm: true` or the estimate is under
  `RESEARCH_CONFIRM_ABOVE_USD` (default 0). The client shows the estimate + spend in a confirm.
- Billing error (402 / credit wording) → `setApiFallback()` 60-min window; `getApiFallbackInfo()`
  returns `{ active, expiresAt, retryInMins }`. Route catches in `events.js` / `risk.js` also call it.
- `LOW_COST_MODE=true` disables AI entirely (separate from fallback).

---

## Scenario engine — custom scenarios
`POST /api/scenario/custom` uses `applyFactorShocks()` (not `applyShocks()`).
These return different field shapes:

| `applyShocks()` | `applyFactorShocks()` |
|---|---|
| `r.impactGBP` | `r.totalImpactGBP` |
| `r.shockPct` | (compute from `r.totalImpactGBP / r.currentValGBP * 100`) |
| — | `r.equityImpactGBP`, `r.ratesImpactGBP`, `r.fxImpactGBP` |

The React renderer in `client/index.html` uses the `applyFactorShocks` field names.
**Do not** use `r.impactGBP` or `r.shockPct` in the custom scenario path — they are
`undefined` there, causing `.toFixed()` to crash and blank the screen.

---

## AI text pipeline — citations become provenance
Claude's web_search tool emits `<cite index="0-2">text</cite>` markup into JSON string
fields. Both the `<cite` and `(cite` opening forms are accepted defensively —
matching only one would leave the other's opening tag visible on screen.

There are two paths, and the difference matters:

**Non-research surfaces** strip the markup outright. `stripCiteTags(str)` is applied to:
- `fetchAllAnalysis()` — events (headline, detail), risks (title, detail), econ (title, body)
- `fetchTickerExplain()` — what, now, portfolio fields

Do not remove this — the React renderer uses plain string nodes and would display raw tags.

**Research reports resolve the markup instead of deleting it.** `parseCiteTags()` maps each
cite index to the URL web_search actually returned, and `attachProvenance()` walks the
report to produce `citedSources` (pages a claim was attributed to) and `allSources`
(everything searched). The client renders these as footnotes, so a reader can tell a
searched figure from a generated one.

`extractJSON(raw, type, { preserveCitations: true })` is REQUIRED on every research branch.
Without the flag, extractJSON removes the closing `</cite>` unconditionally, which orphans
the opening tag and makes every citation unresolvable — the report then renders as though
nothing was ever sourced. There is a regression test for this.

---

## Test patterns
```bash
npm test   # all suites in tests/
```

Key conventions:
- `jest.resetModules()` in `beforeEach` — required because providers read `process.env`
  at module load time
- `global.fetch = mockFetch` — all HTTP mocked via Jest, no real network calls
- `tests/markets.test.js` mocks fetch by URL (Yahoo/FRED/Finnhub/Frankfurter/Polymarket);
  `tests/ideas.test.js` mocks `research/llm.callAgent` and spies `markets.getSnapshot`.

- `tests/research.test.js` — cross-asset layer, policy proxy, provenance, batch adapter,
  no-fabrication guarantee. `tests/researchPipeline.test.js` — five-agent pipeline, QA gate,
  interrogation, fact check in the pipeline, estimate/confirm, batch job.
  `tests/costTransparency.test.js` — pricing, USD budget, transport receipts + batch mode,
  fact-check rules, red-team log.

Current status: **all suites passing** (run `npm test` for the count).

---

## Write-auth middleware
`server/middleware/auth.js` guards all mutating (POST/PATCH/DELETE) routes.
- If `DISPATCH_ADMIN_KEY` env var is **not set**: no-op (dev mode, open access).
- If set: requires `x-dispatch-key` header matching exactly.
- Applied per-route (not globally) in: ideas.js, markets.js, import.js, events.js, risk.js, research.js, news.js (POST /api/news/card).

## Institutional Research — five-agent pipeline + interrogation

### Architecture (`server/research/`)
```
orchestrator.js        Pipeline: draft → extract → FRED fact check → parallel(auditor, redTeam, PM) → chair → gate → bounded revision
llm.js                 Role-based adapter over claudeTransport (budget-gated, per-role models, webSearchTool(model))
factCheck.js           Deterministic claim check against the verified FRED facts — free, sourced, conservative
redTeamLog.js          Append-only log of red-team warnings (data/redteam_log.jsonl) for later scoring
claimLedger.js         Claim normalization, audit merge, hard-fail detection (CLM-xxx ids)
sourceRegistry.js      Source validation/dedup/tier inference (SRC-xxx ids) — never invents URLs
qualityGate.js         15-dimension weighted score + deterministic hard fails (prob sums, unsupported claims, dangling sources)
exhibits.js            FIXED set of live market charts per report type (D-28, PR 4) — code-chosen, never the model's
reportStore.js         Versioned report persistence (data/research_reports/, gitignored; memory-only in tests)
interrogator.js        Truth-over-agreement chat pinned to a reportId; corrections append with audit trail
agents/                leadAnalyst (draft reuses fetchResearchReport + extraction + revision), dataAuditor,
                       redTeam, portfolioTranslator, icChair
```

### Key behaviours
- **Report types**: macro, fx, rates, thematic, equity, commodities + **sector** (new).
- **Lead draft reuses `fetchResearchReport`** so all existing report shapes/renderers are unchanged.
  QA metadata is attached to the research payload (`reportId`, `institutionalQA`, `claimsCount`, `sourcesCount`).
- Base pipeline = 6 calls (draft, extract, audit, red-team, PM, chair); each revision round +2.
  All calls pass through the USD budget gate. Models: `SONNET_MODEL` (default Sonnet 5.5; `server/providers/models.js`) for every draft (all seven types) and the auditor / cross-asset PM, **Opus 5.5 (`claude-opus-5-5`) for the red team and IC chair only (D-27)**, Haiku 5.5 for claim extraction only (D-26). **No Haiku stand-in (D-19):** a failed Sonnet or Opus call throws `SONNET_UNAVAILABLE` with a plain-English reason and the report is unavailable.
- **Every agent receives the verified FRED block** (`verifiedBlock`) — reviewers used to judge
  the draft with no market data of their own.
- **Fact check before audit**: `factCheck.checkClaims()` settles FACT claims naming exactly one
  held series with one plausible level (not a change, forecast, other date or earlier year) —
  VERIFIED or CONFLICTING_DATA, with a real `fred.stlouisfed.org/series/...` source. The auditor
  only receives unsettled claims; if none remain it is skipped (QA says why). Keep it conservative:
  a wrong automated verdict is worse than an extra search.
- Red-team warnings are logged per report (`GET /api/research/redteam-log`); outcomes are appended
  later as separate `type: "outcome"` records, never edited in.
- Draft failure → `runPipeline` throws → route returns 503 `available: false`. There is no
  seeded report. Reviewer failure → retried ONCE after ~60 s if temporary (429/529/5xx/timeout; never budget/billing/400);
  if it fails again → verdict `NOT_RUN`, the QA line names each failed reviewer and the plain reason; never fake a passed review. If some reviewers ran and one did not, the report is never a clean APPROVED: it shows APPROVED WITH CAVEATS and "Partly unreviewed — <who>: <why>" (`institutionalQA.unreviewed`).
- `RESEARCH_MULTI_AGENT=false` → one draft call per report (`singleCallReport`), still priced,
  versioned and stored; QA honestly NOT_RUN.
- Chair's `REVISION_REQUIRED` stands even if the numeric score passes the threshold (gate never overrides adjudication upward).
- **`dataAsOf` (D-30)** is the date of the report's OLDEST verified figure (`macroContext.oldestFigureDate`),
  `null` when it was given none — never the generation date. `research.dataFetchedAt` is when the data was
  retrieved; `generatedAt` is when the report was made. The client shows all of them.
- **The Morning Bulletin uses the same verified block** (`macroContext.getMacroContext()` + `toPromptBlock()`):
  dated per figure, STALE-flagged, Markets-overlaid. Do not rebuild a second FRED block from
  `fred.getAllRates()` — it returns observation objects `{value, date, source}`, not numbers.
- Interrogation conversations are pinned to their reportId — a newer report sets `newerReportAvailable: true` but never swaps context.
- Corrections: `store.addCorrection()` appends `COR-xxx` entries + marks claims `CORRECTED` — history is never silently mutated.

### Endpoints
- `GET  /api/research/report?type=` (cached 24h) · `POST /api/research/report/refresh` (auth; `confirm: true`)
- `GET  /api/research/report/estimate?type=` · `GET /api/research/spend` · `GET /api/research/redteam-log`
- `GET  /api/research/report/progress?type=` — live stage labels during generation
- `GET  /api/research/report/versions?type=`
- `GET  /api/research/report/:reportId/qa` · `GET /api/research/report/:reportId/sources`
- `POST /api/research/interrogate` `{reportId, question ≤2000ch, conversationId?}` (auth; 503 + `aiStatus: UNAVAILABLE` when AI off)

### Env vars
`RESEARCH_MULTI_AGENT` (default true), `RESEARCH_MIN_QA_SCORE` (85), `RESEARCH_MAX_VALIDATION_ROUNDS` (2),
`RESEARCH_MAX_AGENT_CALLS` (8), per-role models: `RESEARCH_{LEAD,EXTRACT,AUDITOR,REDTEAM,PORTFOLIO,CHAIR,CHAT}_MODEL`,
`RESEARCH_CONFIRM_ABOVE_USD` (0), `RESEARCH_BATCH_TIME` (06:40), `RESEARCH_BATCH_TYPES` (all).

### Frontend (client/index.html)
QA strip (score/status/claims/sources) + cost receipt (`RpCostReceipt`, `.rp-cost-*`) + expandable QA panel
(agent verdicts, disagreements, claim ledger, corrections log) + verified data / policy proxy / estimates /
cited sources (`Rp*`) + source registry viewer + interrogation chat (`.interro-*`, `.qa-*`, `.claim-*`, `.src-*` CSS).
Top bar shows today's AI spend (`.ai-spend-chip`) from `/api/health` budget.
Progress polling replaces time-guessed phase messages when the orchestrator reports a real stage.
**Live market charts in reports (D-28, PR 4; `RpExhibits`, `server/research/exhibits.js`):** every report payload carries `exhibits` — a fixed list of chart specs for its type, added at read time by `attachQA` so reports written before this change get them too. Specs only; the client draws them with the existing `CompareChart` / `MarketChart` / `CurvePanel` / `MacroCard` from the free Markets/FRED endpoints (cost $0, no AI; the model never picks a chart, so it cannot plot something invented). Charts are LIVE (latest data) with a ▼ marker on the report's `generatedAt` day (none if that day is outside the window or more than 5 days older than the last bar). On a macro chart the marker sits on the latest print PUBLISHED on or before the report day (`mcReportPoint`; macro points sit on their period end, not their release day), with a caption naming it; none when no print has a publication date. The yield-curve exhibit has no time axis, so it carries no marker and says so (the report's own 2Y/10Y/2s10s sit beneath it). Beside each chart, the report's own verified figure for the same series: verified rows carry `key` (macroContext fact key) and each spec lists `factKeys`; an older report whose rows lack keys just shows no such line. Sets: rates = curve + 2s10s; fx = GBPUSD/EURUSD/USDJPY rebased + DXY; equity and sector = SPX vs UKX rebased + US10Y + WTI; macro = CPI + payrolls (beside the existing rates chart); thematic = Gold/WTI/DXY rebased; commodities = WTI − Brent spread (beside the existing EIA chart). `tests/reportExhibits.test.js` guards that every exhibit is drawable.

## Scheduled refresh
The Markets refresh runs **inside the server** (`jobs/marketsScheduler.js`), weekdays 07:45
and 14:45 Europe/London with one catch-up after sleep. The old Cowork scheduled task was removed — it ran in
a cloud sandbox and could never reach `localhost:3001`. Auto-start at login:
`bash install-autostart.sh` (launchd agent `com.thedispatch.server`).

---

## Key decisions already made — do not revisit without good reason
1. **View-only** — no order execution, no rules-based idea engine, no Shariah gating
   (removed Sep 2026 at the owner's request; git history has them). Ideas may be long or short.
2. **No fabricated fallbacks** — research failure is a 503 `available: false`, never a seeded report.
3. **Every Claude call goes through `claudeTransport`** — priced, recorded, on the receipt.
4. **Budget caps are USD**, measured from real usage and persisted; a budget error never falls
   through to another paid provider. $20/month warn-only, $5/day hard.
4b. **No AI on a schedule by default** — research, bulletin and events/risk are button-driven.
5. **Model ids carry no date suffix** — `claude-sonnet-5`, `claude-sonnet-5-5`, `claude-haiku-5-5` (`claude-haiku-4-5` is the rollback). Never
   hardcode a Sonnet id: use `models.sonnetModel()`. The web_search
   tool type is model-dependent (`web_search_20260209` for Sonnet 5 / 5.5, `web_search_20250305` for
   Haiku 4.5 and 5.5 — dynamic filtering is unconfirmed for Haiku 5.5); sending the wrong variant is a 400, so use `webSearchTool(model)`.
   **Forced tool use** (`tool_choice` `any`/`tool`) is also a 400 on Sonnet 5.5 — never set it
   directly; use `models.searchRequest(model, system, tool)`, which forces only where allowed
   (Haiku 4.5, Sonnet 5; Haiku 5.5 is deliberately not forced, D-26) and otherwise sends `auto` + a "search first" instruction.
6. **Markets data is free-only** (budget £0). Yahoo is unofficial — keep fallbacks per instrument.
7. **Freshness is measured, not assumed** — never label a value "live" without its print time.
8. **Stale values are shown flagged**, never silently reused or replaced by seeds.
9. **Markets refresh slots 07:45 + 14:45 UK** + manual button; `GET /api/markets` never fetches.
10. **Idea cards cite only supplied inputs**; server resolves links — the model cannot invent URLs.
11. **Fed policy path is a labelled proxy** (DGS2 − DFF), never a probability.
12. **Cite-tag stripping is server-side** — React renderer cannot parse HTML in string nodes.
13. **Budget fallback is 60 min** after an Anthropic billing error.
14. **Polygon free tier** uses `/v2/aggs` not `/v2/snapshot` (403 on free tier) — backtester/momentum only.
15. **Scenario uses T212 snapshot** — falls back to seeded positions when no snapshot.
