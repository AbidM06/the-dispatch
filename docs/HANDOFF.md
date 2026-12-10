# HANDOFF — where the work stands

> Living document. **Every agent updates this before stopping** (see AGENTS.md → Working
> protocol). Newest entry at the top of the log. Keep "In progress" accurate — it is how
> two models avoid editing the same thing.

**Last updated:** 2026-12-10 · **by:** Claude · **branch:** `claude/jolly-wozniak-9gxprs`

---

## 1. Current state (on `main`)

The Dispatch is a personal, **view-only** market dashboard used for **sales & trading
interview prep and learning markets** — not for personal trading any more. Node/Express
server on port 3001 + single-file React client (`client/index.html`). Runs on the owner's
Mac as a launchd service (`com.thedispatch.server`, auto-starts at login).

Working and merged (PR #4, 2026-09-28):
- **Markets tab** — FX, rates & credit, equities, commodities, crypto, macro, prediction
  markets (Polymarket). Free sources only; every value carries source, timestamp and link.
  Auto-refresh weekdays **07:45** and **14:45** London + manual Refresh.
- **Research tab** — five-agent pipeline (lead analyst → claim extraction → FRED fact check
  in code → data auditor + red team + cross-asset PM in parallel → IC chair → quality gate).
  Seven report types. **Generated only when the owner presses Generate**, after a cost
  estimate + confirm. Each report shows a cost receipt. Interrogation chat per report.
- **Trade idea cards** — on demand from News and Research (one AI call, no web search,
  cites only supplied inputs).
- **Cost controls** — every Claude call priced from real usage into `data/ai_spend.json`.
  Caps: monthly **$20, warn-only** (banner + confirm warning); daily **hard stop**.
  No AI runs on a schedule (research batch, bulletin, events/risk refresh are opt-in flags).
- **No-fabrication policy (D-02)** — research, Sales/Macro, events/risk and the News
  calendar return "unavailable" rather than invented content. The Daily Brief now follows
  it too (D-29, PR pending). **Coverage is not yet complete:** `aiRefreshJob` and the
  scenario engine still use seeds (see AGENTS.md "Known seed usage") and the audit's FRED /
  bulletin / freshness items (§4) are open — the policy is the rule, the audit tracks where
  the code does not meet it yet.
- **Journal stage 1** merged (PR #6, 2026-09-28): every idea logged immutably, JOURNAL tab, pitch-first drill.
- Tests on `main` after PR #6: `npm test` → 373 passing. PR #7 (Sonnet 5.5 setting) adds 4.

## 2. In progress

| Task | Agent | Branch | Status |
|---|---|---|---|
| Date-proof the last fixed-date Journal test (CI red) + News REFRESH really refetches with an honest 'FETCHED' time + a refused news card shows what the attempt cost | Claude | `claude/jolly-wozniak-9gxprs` | PR #21 open (draft); 652 tests pass. Needs Codex review, then owner merge + `git pull` + Mac restart |
| WO-02 cleanup: remove the UMUSHROOM view, the equity AMD box, and named-bank personas in prompts (D-37, D-40) | Claude Sonnet 5.5 (builder, D-42), checked by the overseer | `claude/admiring-ritchie-t8j3dv` | **Merged** (PR #18, 2026-11-15; Codex found no issues). Owner to `git pull` + restart the Mac |
| WO-03 news card: full spec in `docs/WORK_ORDERS.md` (D-41, D-43) | Claude Opus 5.5 (builder), checked by the overseer | `claude/admiring-ritchie-t8j3dv` | **Merged** (PR #19, 2026-11-15; Codex found no issues on the third round). **Never run against the live AI**: the owner updates the Mac, presses EXPLAIN on one headline and reports the card and its receipt. The Morning Bulletin stays until then (D-41) |
| **Evidence-gate programme** (D-33 to D-39): plan, decisions and work orders in `docs/WORK_ORDERS.md` | Claude (overseer) | — | PR #16 merged. The follow-up docs PR #17 (`claude/bold-babbage-isrzsv`) is contained in the WO-02 branch: merging the WO-02 PR also lands it |
| WO-01 integrity fixes: 3 date-dependent tests, revision relabel → `REVISED_UNCHECKED`, pre-filled report templates, Events/Risk 'exactly N' quotas | Claude Opus 5.5 (builder) | `claude/integrity-fixes` | Merged (PR #15, 2026-11-15); overseer re-ran `npm test` on `main`: 618 pass. Owner to `git pull` + restart the Mac, then press REFRESH RISK |
| Research uses current prices: refresh before each report, newest source wins, STALE flags (D-20) | Claude | `claude/fresh-report-data` | Merged (PR #11, 2026-09-30) |
| Daily Brief: no seed data (D-29) — Markets snapshot only, previous-close deltas, 'unavailable' when missing, Actionable setup removed, Next event 'unavailable' | Claude | `claude/brief-no-seed` | Merged (PR #7, 2026-10-21). Owner to `git pull` + restart the Mac, then check the Desk tab shows previous-close changes and 'unavailable' for Next event |
| Data-accuracy audit items 2–6 (D-30): FRED `limit=1`, bulletin data block (3bps / 'as of today' / dropped block), schemas stripping `basis`, stale rates + freshness aging, research `dataAsOf` | Claude | `claude/audit-data-integrity` | PR open (draft); needs Codex review, then owner merge + `git pull` + Mac restart. Audit item 1 (Brief) is separate (`claude/brief-no-seed`, D-29, PR #7) — this branch is cut from `main` and does not touch `brief.js`; the two only meet in HANDOFF/DECISIONS/AGENTS (merge those by hand). |
| Journal stage 2: outcome tracking & scoring (D-18) | Claude | `claude/journal-tracking` | Merged (PR #8, 2026-09-28) |
| Sonnet only, no silent Haiku (D-19) + default Sonnet 5.5 (D-17) | Claude | `claude/sonnet-only` | Merged (PR #10, 2026-09-30) |
| Fix: Sonnet 5.5 rejected every research report (forced `tool_choice` → 400) | Claude | `claude/sonnet55-tool-choice` | Merged (PR #13, 2026-09-30) |
| Morning Bulletin: no canned fallback (honest 'unavailable' + reason), pitch script → short summary (D-24) | Claude | `claude/magical-carson-7nyf2s` | PR open (draft); needs Codex review, then owner merge + Mac restart. **Root cause of the owner's failed AI call is NOT yet known** — no log was available; the on-screen reason will now show it. Owner to press REFRESH BULLETIN after updating and report the reason shown |
| UMUSHROOM notes section blank since the 12 Oct plan-update note (D-25) | Claude | `claude/umushroom-notes-index` | PR open (draft); needs Codex review, then owner merge + `git pull` + Mac restart (`launchctl kickstart -k gui/$(id -u)/com.thedispatch.server`). Verified against the live repo: 6 notes load, none skipped |
| Red team + IC chair on Opus 5.5 (D-27) | Claude | `claude/opus-reviewers` | Merged (PR #5, 2026-10-20). Owner to restart the Mac, generate one report and compare its receipt with an earlier one |
| Haiku 4.5 → Haiku 5.5 for every Haiku job incl. research claim extraction (D-26) | Claude | `claude/haiku-5-5` | Merged (PR #4, 2026-10-20) |
| More interactive charts (D-28) — PR 1 of 4: Markets compare/overlay + 1Y/5Y ranges | Claude | `claude/market-compare-charts` | Merged (PR #6, 2026-10-20) |
| More interactive charts (D-28) — PR 2 of 4: Journal idea price chart (entry zone, target, stop) | Claude | `claude/journal-idea-chart` | Merged (PR #8, 2026-10-21) |
| More interactive charts (D-28) — PR 3 of 4: yield curve (latest + 1w/1m/1y) and macro views with release dates | Claude | `claude/curve-macro-charts` | Merged (PR #10, 2026-10-21) |
| More interactive charts (D-28) — PR 4 of 4: live market charts inside research reports | Claude | `claude/report-charts` | PR #12 open (draft), Codex approved at f845b95; main (PR #11) merged into the branch to clear conflicts. Last of the D-28 plan |
| Research draft token limits doubled (D-32): macro failed with `max_tokens` after retries | Claude | `claude/confident-hamilton-o9ugju` | PR open (draft); needs Codex review, then owner merge + `git pull` + Mac restart. Owner to generate a macro report and read the cost receipt |
| Economic calendar (D-31): FRED release dates for CPI/jobs/PCE/GDP (FOMC shown as 'not listed by FRED'), previous readings, Desk 'Next event' + News calendar | Claude | `claude/economic-calendar` | Merged (PR #11, 2026-10-22), Codex approved; owner to `git pull` + Mac restart. **Not verified against live FRED** (sandbox cannot reach it): after merging, press Refresh on the Markets tab and check the News tab calendar fills in |
| Journal tab: UMUSHROOM view (D-23) — reads public `dispatch-umushroom` | Claude | `claude/umushroom-view` | PR #1 (draft) approved by Codex at d6d8d91, CI green; owner to merge AFTER dispatch-umushroom PR #1, then set `UMUSHROOM_RAW_BASE=.../dispatch-umushroom/main` in the Mac `.env` and restart. Open for owner: sterling-hedge headroom on the -18% cap; scheduled 07:45 morning-note task not yet set up |

## 3. Next up (agreed with the owner, not started)

In the owner's order of interest. **Propose and confirm before building each one.**

**Update 2026-12-10:** step (1) below is done: the owner ran a real news card on the Mac (it worked, showed its receipt, 17 s, 0 web searches). **Next, in order:** (a) propose the Morning Bulletin removal (owner chose it as next; a small deletion PR, to be proposed and approved before building); (b) **WO-04 PR 1** (pipeline + rates report), now fully specified in `docs/WORK_ORDERS.md` with the owner's choices (D-46): tests first by an overseer session, build in a separate session, cold review in a third (D-45); (c) owner runs one real rates report → the overseer writes the PR 2 field table → WO-04 PR 2; then WO-06 Part A, WO-06 Part B and WO-05 as below.

**Order from 2026-11-15 (evening), set by the overseer at the owner's request (D-44, D-45):**
(1) the owner runs one real news card on the Mac and reports the receipt → fix what it shows; (2) remove the Morning Bulletin (D-35, D-41);
(3) WO-06 Part A, credit data in Markets (free, no AI); (4) WO-04, research on the evidence gate; (5) WO-06 Part B, the credit report type;
(6) WO-05. **The overseer model will change** (Fable → Opus 5.5) when the owner's allowance runs out: read "When the overseer changes model" in
`docs/WORK_ORDERS.md` before overseeing anything. WO-04, WO-06 Part B and WO-05 still need their full work orders written — start a FRESH session for each.

**From 2026-11-15 the agreed order is the evidence-gate programme in `docs/WORK_ORDERS.md`** (D-35): WO-01 integrity fixes → WO-02 remove UMUSHROOM → WO-03 news card (replaces the Morning Bulletin) → WO-04 research on the same gate → WO-05 scoring, lessons ledger and the record. Items below that it does not cover (prediction-market charts, idea card format) wait behind it. Journal stage 3 (item 1) is folded into WO-05.

1. **Journal tab** — design agreed; build in three reviewed stages (D-16):
   stage 1 logging/browsing/pitch toggle → stage 2 outcome tracking & scoring →
   stage 3 reflections & lessons ledger.
   - Every generated idea is logged **as written, never edited**, with the entry price's
     source, timestamp and link.
   - Each idea declares a horizon: **tactical ≤2 weeks, swing 1–3 months, strategic 3–12 months**.
     Tracked on daily closes; closes when target or stop is hit or the horizon expires.
   - Scored in **R multiples** (1R = loss if the stop is hit) and **vs just holding the S&P**
     over the same period. "Was the thesis right?" is scored separately from "did it make money?".
   - A **reflection note** when an idea closes: idea as written → outcome → verdict
     (good/bad thesis × good/bad outcome) → what went right → what went wrong (tagged:
     thesis / timing / instrument / levels / surprise event / bad data) → lesson → concrete rule change.
   - A **lessons ledger** fed into every new idea prompt; a **monthly review** promotes a
     lesson to a permanent rule only when the pattern repeats (avoid over-reacting to luck).
   - **Pitch toggle**: "my pitch first" (owner writes theirs, then sees the AI's) or "AI only".
   - Ideas listed newest first. The red-team log (`GET /api/research/redteam-log`) is scored here too.
2. **Idea card format** — agreed: a one-line 60-second **pitch headline**, then a **desk
   trade card in time order**: what happened (source, time) → what's priced in vs our view →
   thesis (2 lines) → expression (instrument, long/short, why this instrument) → entry /
   target / stop / risk-reward → dated catalysts → risks → what proves it wrong → review dates.
   Instruments: **ETFs and FX pairs**. Shorts allowed (no Shariah gating any more).
3. **Prediction-market charts for Fed decisions, CPI and PCE** — Kalshi has these series;
   exact market IDs still need verifying (the cloud sandbox could not reach Kalshi).
4. ~~**Real economic calendar**~~ — built on `claude/economic-calendar` (D-31, PR pending): FRED release dates for
   CPI, jobs, PCE, GDP (FOMC decision dates are NOT available from FRED — said on screen), shown on the Desk 'Next event' and the News calendar.
5. Suggested, **not yet approved**: cross-asset "what moved and why" strip; data surprise
   tracker (consensus vs actual + first-hour reaction); moves in standard deviations;
   3-line morning note.

## 4. Open items / known issues

- **Data-integrity audit findings** (Codex, 2026-09-28, on `main` 14780c6 —
  [full report](https://github.com/AbidM06/the-dispatch/pull/5#issuecomment-5876158200)).
  Confirmed with mocked checks. Item 1 (Brief) is fixed and merged (D-29, PR #7); items 2–6 are fixed on
  `claude/audit-data-integrity` (D-30, PR #9, pending):
  1. **P1 Brief — FIXED (D-29, PR #7 merged)** (`server/routes/brief.js`) manufactured missing values: March-2026
     `RATES_SEED` on an empty cache; per-series seed back-fill inside a partial cache while
     reporting `source: "cache"`, `stale: false`; "what changed" against fixed `PREV_RATES`;
     hand-typed calendars with the current year guessed; fixed catalysts and instrument
     claims in prose. Loaded on every page open.
  2. **P2 FRED** (`server/providers/fred.js`) requests `limit=1`, so a newest "." (no data)
     row loses a series that has a valid previous value.
  3. **P1 Bulletin** (`server/routes/bulletin.js`) calls `toFixed` on FRED observation
     objects, so a normal response silently drops the whole grounding block; HY OAS
     3.17 (%) becomes "3bps" instead of 317bps; no observation dates.
  4. **P2 Schemas** (`server/schemas/index.js`) strip metadata such as `basis` from
     events on validate.
  5. **P2 Markets freshness** is labelled at fetch time and never aged on read; the
     compatibility cache drops `stale`/`staleSince` and resets cache age, which the Brief
     then reads as fresh.
  6. **P2 Research `dataAsOf`** uses generation/retrieval time, not the observation dates of
     the inputs (`routes/research.js`, `research/orchestrator.js`).
  Superseded: the old sync-vs-batch validation split no longer applies (the batch job now
  runs the same pipeline); consolidating the per-type validators is a low-priority follow-up.
- **PR #3** (`claude/relaxed-brown-8q5ynd`, older review branch) — do **not** merge (built on
  the old code). Its four important fixes are in `main`. Smaller items **not yet checked
  against current code**: FRED `limit=1` losing a series on a "." holiday row; Zod schemas
  stripping provenance fields (`.passthrough()`); bulletin macro lines dated by observation
  and HY OAS percent→bp; snapshot freshness should report the OLDEST component; research
  sync path should use the same validators as batch. Owner to close #3 once satisfied.
- Yahoo Finance (Markets primary source) is unofficial and can 403 — each instrument has
  fallbacks.
- Cost estimates start as an assumption (~$0.70/report) until real receipts exist.
- The cloud sandbox cannot reach Kalshi, Polymarket or the React CDNs; UI checks there load
  the libraries from npm instead.

## 5. Owner & environment notes

- The app is shown to interviewers and desk contacts by **live demo** on the owner's Mac (2026-11-15).
- The owner wants to be **questioned before anything is built** (what exactly, and why),
  and wants **plain-English explanations** — learning JS/Node/shell from the basics.
- Mac path `~/Desktop/the_dispatch`; restart the server with
  `launchctl kickstart -k gui/$(id -u)/com.thedispatch.server` (it reads `.env` only at start).
- `.env` holds real keys — never print values; show names only (`cut -d= -f1 .env`).
- Update the Mac after a merge — safely (never force-move `main`; local commits must survive):
  ```
  cd ~/Desktop/the_dispatch
  git status --short                 # must print NOTHING — if it lists files, stop and ask
  git switch main
  git pull --ff-only origin main     # only moves forward; if it says "diverged", stop and ask
  launchctl kickstart -k gui/$(id -u)/com.thedispatch.server   # restart only after the pull succeeded
  ```
  `--ff-only` refuses to rewrite or merge anything: if your `main` has commits GitHub
  doesn't, it stops with an error instead of discarding them. (Reviewed by Codex on PR #5.)

## 6. Switching models (e.g. when a usage limit is reached)

- **Agent with repo access (Codex, Claude Code):** "Read AGENTS.md and docs/HANDOFF.md,
  then tell me where we are and what you propose next. Don't change anything yet."
- **Chat-only model:** run `npm run context-pack` on the Mac and upload `context-pack.md`
  with the same instruction.

---

## Session log (newest first)

### 2026-12-10 — Claude: CI red again from a fixed-date test
- `npm test` on `main`: 642 pass, 1 fail — `journalTracking` "a prediction market that left the snapshot is still priced from the saved source". Same cause as WO-01 item 1: the idea is dated 2026-09-01 with a 42-day horizon and its history ends 2026-09-07, so on today's clock it reads `unavailable`. Server code is right; the test now pins `Date.now` to 2026-09-08 (restored in `finally`). No assertion changed. 643 pass.
- PR #20 (docs + `.gitignore`, Codex found no issues twice) is still open for the owner to merge.
- **The owner ran a real news card on the Mac: it works, shows its receipt, took 17 s and made 0 web searches** (the writer chose not to search; searches are allowed and uncapped, D-43, but not forced). That meets D-41's condition for removing the Morning Bulletin — the removal is still to be proposed and approved.
- Owner also reported REFRESH not updating and a top-story press showing no cost. Causes found in code: (1) headlines are cached 30 min, REFRESH re-read the cache, and the label showed the time of the click, not of the fetch; (2) a top story that repeats the previous card is refused (503) AFTER the writer call was billed, and the refusal showed no cost (the spend was in the ledger and the top-bar chip only). Owner approved both fixes:
  - `GET /api/news?refresh=1` (REFRESH) refetches Finnhub unless the headlines are under 60 s old; `fetchedAt` is the real fetch time (a cached answer keeps it); a failed forced refresh serves the old headlines with their old time plus `refreshFailed` (toast). Label: "FINNHUB · FETCHED hh:mm" (+ STALE). The news card reads the same cache, so it sees refreshed headlines.
  - A refusal after an AI call carries `cost` (the attempt's receipt); the unavailable box shows "COST OF THIS ATTEMPT". 9 new tests (`tests/newsRefresh.test.js`, 3 in `newsCardTransport.test.js`), all failing first.
  - Browser check (headless Chromium, real server, fixture headlines and a fixture 503 with fixture cost figures, day + night): label, `refresh=1` request and the receipt in the box; no page errors. Not verified against live Finnhub.
- **WO-04 is now specified in full** in `docs/WORK_ORDERS.md` (D-46). Owner's choices: keep each report type's layout but make every prose field a list of cited sentences (cite-or-drop like the news card); the sentence evidence check replaces the data auditor; red team, cross-asset PM and IC chair stay as commentary (shown, logged, not the gate); forecast tables are opinions (cite + scoreable 'proved wrong if', else removed and counted); old reports stay visible with a banner; built as pipeline + rates first, the other six after the owner runs one real rates report. Nothing built yet.
- Codex round on the WO-04 spec, three P1s, all real and fixed in the spec: (1) `draft`/`evidencecheck` roles must be registered or `modelForRole()` silently uses Haiku (D-19) — now required, with a test on the request model; (2) the figure rule would reject every forecast (its target is new by definition) — forecasts are now structured fields, the shown line is code-built, only the rationale sentences face the figure rule; (3) a catalyst's name and date were unchecked — calendar catalysts take them from the `C#` entry in code, searched ones are gated as one whole sentence.
- This branch also merges PR #20's branch (`claude/admiring-ritchie-t8j3dv`: D-44, D-45, WO-06, the `.gitignore` line) with the doc conflicts resolved, so PR #20 and PR #21 can merge in either order.
- Next: the owner merges (PR #20, then #21, or #21 alone, which contains #20); `git pull` + restart; then the Bulletin-removal proposal.

### 2026-11-15 (end of day) — Claude (overseer): WO-03 merged, small follow-ups, credit interest
- PR #19 (news card) merged by the owner. The owner has archived the `dispatch-umushroom` repo (D-37 complete).
- `data/economic_calendar.json` was NOT in `.gitignore` although the brief said it was (the owner's `git status --short` listed it, which the update steps treat as "stop and ask"). Added, with its `.tmp`. It holds only FRED release dates.
- **Credit is now decided (D-44):** high yield and distressed first, investment grade too; US, free data; market level and single names (CoreWeave was the spark, from genuine curiosity). Two steps — Markets data, then a report type after WO-04 — planned as WO-06. **Model change (D-45):** the owner will run out of the stronger model; the safeguards that survive it are written into `docs/WORK_ORDERS.md`. Nothing built yet.
- Open follow-ups: idea cards still use the unaged freshness label (`marketContext()`), which the news card fixed for itself; the Morning Bulletin removal waits on the owner seeing a real news card.

### 2026-11-15 (late) — Claude (overseer) + Claude Opus 5.5 (builder): WO-02 merged, WO-03 news card built
- WO-02 merged by the owner (PR #18; Codex found no issues). Owner still to `git pull` + restart the Mac.
- **WO-03 news card is built** on `claude/admiring-ritchie-t8j3dv`. The overseer wrote `tests/newsCard.test.js` first (contract in its header); the first Opus builder attempt stopped on the account spend limit before writing anything; the owner said "try again" and the second attempt finished.
  - New: `server/inputs/registry.js` (the idea cards' input builders, moved and shared), `server/news/gates.js` (gate A in code, gate B prompt + verdicts), `server/news/card.js` (pipeline, What moved, What to watch, receipt), `server/news/store.js` (append-only `data/news_cards.jsonl`, hashed). Routes `POST /api/news/card`, `GET /api/news/cards[/:id]`. `callAgent` gained roles `newscard` / `newscheck` (both Sonnet) and an opt-in `withContent` return. Client: EXPLAIN per headline, "Explain top story", NEWS CARDS list and card.
  - Web-search evidence (`W#`) is only the passage the API itself returns on a citation (`cited_text`, about 150 characters); a search source with no passage supports nothing and the sentence is removed and counted.
  - **Overseer's review found one weakness and fixed it:** the figure check accepted a number if it matched digits inside an evidence line's timestamp or a tenor name ("up 9%" passed on the "09" of a date; "10bp" on "10Y"). Timestamps and tenor names are now excluded; only a date's year still counts. Two tests added (fail on the builder's code).
- **Codex round 1 on PR #19, two P1 findings, both real, both fixed:** (1) Financial Times was not excluded (D-38) — the search tool now carries `blocked_domains: ["ft.com"]`, an ft.com citation supports nothing, an FT headline is refused as the story and never offered as an input; (2) market lines used the freshness label recorded at refresh time, so an old print could reach the writer and checker as "Real-time" — now aged against now (`markets.ageFreshness`). Idea cards still use the unaged label (same shared builder, out of this order's scope; worth a follow-up).
- **Codex round 2, one P1, real, fixed:** the writer's reason for its top-story pick was stored and shown without passing either gate (an unsupported figure or a recommendation could appear above a filtered card). It is now a sentence in its own section (`whySelected`, shown as "Why this story") that goes through gate A and gate B like every other, is counted when removed, and is ignored on a card made from a chosen headline.
- Tests: **643 passing** (607 + 27 overseer acceptance tests + 9 builder transport tests). Idea-card tests unchanged and green.
- Browser check (headless Chromium, real client, the four news routes stubbed with fixture cards, day and night): sections in the specified order, STALE / PARTLY SUPPORTED / NOT CHECKED tags, the removed-count line, the receipt, the 503 panel; removed text never appears. The figures in those screenshots are fixture data, not a real card.
- **NOT verified:** any live Anthropic call — whether the real model returns the JSON shape, how the search tool attaches citations to a JSON answer (if they do not line up with sentences, those sentences are removed and counted: it fails safe but could leave thin cards), and the real cost per card (builder's guess $0.10-0.25, overseer's $0.15-0.30; neither measured). Live Finnhub and FRED also unverified.
- Not done, by decision (D-41): the Morning Bulletin is untouched until the owner has seen a real card work.
- Next: Codex review → owner merges → owner runs one real card on the Mac and reports the receipt → then the bulletin removal, then WO-04.

### 2026-11-15 (night) — Claude (overseer) + Claude Sonnet 5.5 (builder): WO-02 built, WO-03 approved
- Owner's answers: build step 2 now, Sonnet 5.5 is fine for deletion work; models are chosen on effectiveness first, then cost (D-42); web searches are not capped anywhere, and the news card's evidence check runs on Sonnet 5.5 (D-43); **the news card (WO-03) is approved**, to be built on Opus 5.5 after WO-02 is merged.
- **WO-02 is built** on `claude/admiring-ritchie-t8j3dv` (the session's assigned branch; `claude/cleanup-neutral` was never created). The overseer wrote `tests/cleanupNeutral.test.js` first (12 of 13 failed on the starting code), a Sonnet 5.5 builder made them pass, the overseer re-ran everything and read every changed prompt line.
  - UMUSHROOM: `server/umushroom/`, its route, mount, tests, `.env.example` block and the client view + switch are gone (~217 client lines); `GET /api/umushroom` is a 404; D-23 and D-25 marked superseded.
  - AMD: the `amdImplications` key is out of the equity template and its box out of the client. Nothing else reads the key, so an old stored report that carries it simply shows no box.
  - Prompts: every named bank, strategist, publication series and house-phrase line in `server/providers/anthropic.js` is now a plain job title; three Research-tab type descriptions renamed ("Macro note", "US equity strategy", "Themes report"). Kept on purpose: the "Not affiliated with ..." disclaimers, real data-series names, glossary and interview-prep text.
- Tests: **607 passing** (618 − 24 UMUSHROOM tests + 13 new). No other test file changed.
- Browser check (headless Chromium, real server code): Journal and Research tabs load with no page error and no UMUSHROOM switch. **Not done:** no stored equity report was opened in the browser (none exists in the sandbox and generating one costs AI money) — the old-report case rests on a code search showing nothing reads `amdImplications`. Not verified live: Anthropic, FRED, Finnhub.
- This branch also carries the docs-only commit from PR #17, so merging it lands #17 too.
- Noticed, not changed: `server/engine/glossary.js` has an example naming Goldman Sachs as an AMD market maker (glossary text is allowed to stay under D-40; owner may still want it reworded).
- (Done later the same day: the owner archived the `dispatch-umushroom` repo.)
- Next: Codex review of the WO-02 PR → owner merges → overseer launches the Opus 5.5 builder on WO-03.

### 2026-11-15 (evening) — Claude (overseer: WO-02 did not run; WO-03 spec corrected)
- **WO-02 was NOT built.** The Opus builder session stopped about 2 minutes after launch with "You've hit your monthly spend limit"; it pushed nothing (there is no `claude/cleanup-neutral` branch) and reported about $1 of usage. Nothing is half-done in the repo. Relaunch only when the owner says the limit allows it.
- PR #16 (docs: WO-02 scope, WO-03 spec) was merged by the owner. Codex had raised two P1 findings on the WO-03 spec, both correct, fixed in the follow-up docs PR: (1) web-search sources must carry the passage text the API returned, or the gates have nothing to check a searched sentence against; (2) "What happened" sentences must go through the support check too.
- State for the next agent: WO-01 merged and green (618 tests). WO-02 not started. WO-03 specified, waiting for the owner's go-ahead. No builder is running.

### 2026-11-15 — Claude (overseer: WO-01 checked, WO-02 launched, WO-03 spec)
- Checked WO-01 on merged `main` (PR #15, merged by the owner): the diff matches the order, `npm test` 618 pass. The builder also replaced hard-coded forecast quarter labels with computed ones. Not verified against live AI or data.
- The WO-01 builder session reported about **$10 of usage**. Added cost rules for builders to `docs/WORK_ORDERS.md` (never read the big files whole, short output, no subagents).
- Owner decided: go ahead with the UMUSHROOM removal; remove the equity AMD section; prompts go neutral, no named bank or person (D-40); the news card explains only and the idea button stays the one source of trade opinions; about $0.10 a card is acceptable (D-41).
- WO-02 now bundles the three removals; launched on Opus 5.5. WO-03 (news card) is specified in full and waits for the owner's go-ahead.
- Still open for the owner: archive the `dispatch-umushroom` repo on GitHub.

### 2026-11-15 — Claude Opus 5.5 (builder: WO-01 integrity fixes)
- **Item 1:** the 3 failing tests were fixed-date fixtures read against the real clock; server code was right each time (idea horizon expired → `unavailable`; FRED curve fixture > 7 days old → 502; GDP's only fixture date now past → missing). Each test now pins `Date` to its fixture day; no assertion weakened.
- **Item 2:** a revision sets a failed claim to `REVISED_UNCHECKED` (code-only status), never `PARTIALLY_VERIFIED`; not a hard fail, but caps the report at `APPROVED_WITH_CAVEATS`; `institutionalQA.revisedUnchecked` + `revisedUncheckedNote`; `claimSummary.revisedUnchecked`. Client: "REVISED, NOT RE-CHECKED" in the claim ledger, the note in the QA strip.
- **Item 3:** fx/rates/commodities/macro/equity/sector templates no longer pre-fill directions, roles, stances, example levels/prices/dates/sources; fx asks for 2-4 pair views; AMD lines removed from the equity prompt; forecast-chart quarters computed from today (were fixed Q2-26..Q1-27). Keys and shapes unchanged.
- **Item 4:** Events/Risk/econ prompt says "up to 5/7/3, ranked; fewer is correct; an empty list is acceptable"; schema 0..N; Risk/Events envelopes now keep server-added fields (`analysisMode`), which the old `length(7)` failure had been masking on the no-AI path; Risk tab shows "Nothing met the evidence bar" when empty.
- **The client has no Events panel** (events/econ are loaded into state but never rendered), so only the Risk tab got the empty state — no panel was built (out of scope).
- Checked in headless Chromium against the real server code (real pipeline run with mocked AI agents, all upstream HTTP failing): no page errors; QA strip shows "APPROVED WITH CAVEATS … 1 claim was rewritten after failing the check and was not re-checked"; ledger shows "REVISED, NOT RE-CHECKED"; Risk tab shows the empty message.
- Tests: **618 passing** (603 + 15 new). Not verified live: Anthropic, FRED, Finnhub (no keys or network in the sandbox).
- For the overseer: the equity schema still has an `amdImplications` key (the client renders "AMD PORTFOLIO IMPLICATIONS"); kept because the order froze keys — removing it needs a decision.

### 2026-11-15 — Claude (overseer: agent-setup review, evidence-gate programme)
- Owner asked for a review of the news and research agents against an X article ("Loops and Graphs") and for Claude to act as overseer guiding Opus 5.5. Owner's answers: they are the reader (a student recruiting for Sales & Trading); an opinion without evidence must not be shown; AI stays manual; the goal is showable proof of credibility, shown by live demo.
- Audit findings (details in `docs/WORK_ORDERS.md`): the gate fails only unsupported FACTS, opinions skip checking; a revision relabels failed claims `PARTIALLY_VERIFIED` without re-checking; prompts force counts and some templates arrive with opinions filled in; news is explained from headlines by one unchecked call; report opinions and red-team warnings are never scored.
- Decided: D-33 to D-39. Wrote `docs/WORK_ORDERS.md` (WO-01 in full, WO-02 to WO-05 in outline). Launched Opus 5.5 on WO-01.
- **`npm test` on a clean `main` today: 600 passed, 3 failed** (`journalTracking`, `curveMacro`, `economicCalendar`). No code changed since they passed on 2026-10-22; fixed-date fixtures are the likely cause (not confirmed). WO-01 fixes them first. CI is red until then.
- Not done / open for the owner: archive the `dispatch-umushroom` repo on GitHub (D-37); whether report prompts should keep naming real banks and strategists ("BofA Global Research", "Goldman Sachs", "Daan Struyven / Jeff Currie school") — a credibility question for a public demo, not yet asked.
- The GitHub connector failed to connect in this session (proxy 403), so PR creation from here may not work; the branch is pushed either way.
- Next: overseer checks the WO-01 result, then writes the full WO-03 spec and shows it to the owner before launch.

### 2026-10-22 — Claude (research token limits, D-32)
- Owner's macro report failed: Sonnet 5.5 spent its whole 8,000-token limit thinking and wrote no answer, after the automatic retries. Raised every draft ceiling ~2x (see D-32), the revision call to 16,000, and the request timeout to 10 min for limits over 8,000. Tests 603 passing.
- Real token usage per report is NOT known from the cloud sandbox (the ledger `data/ai_spend.json` and report receipts live on the owner's Mac). Next: owner generates a macro report and reports the receipt (`meta.cost`); if output tokens stay well under the old limits, consider lowering again.
- Not done: no thinking-effort setting (untested on Sonnet 5.5). Open if reports are still slow or costly.

### 2026-10-21 — Claude (live charts in research reports, PR 4 of 4)
- Owner chose: every report type; a fixed chart set per type chosen in code; exhibits inside the report; goals = check the AI's claims, polish, interview prep; live data with a marker at the report date; plan approved as proposed.
- New `server/research/exhibits.js` (the fixed sets); `attachQA` adds `exhibits` to every report payload at read time (old reports included); verified rows now carry `key`. Client: `RpExhibits` between the policy proxy and the report body, reusing `CompareChart` / `MarketChart` / `CurvePanel` / `MacroCard`; the first two gained a `reportDate` marker (`mkReportMarker`, none outside the window).
- Beside each chart the report's own verified figure for the same series, when it has one ("In this report's verified data: …") — so text can be checked against the picture. No automatic text-to-chart matching (a wrong verdict is worse than none).
- Two things differ from the proposal: no sector ETFs exist in Markets (equity and sector share one set) and there is no 2Y instrument (rates shows the 2s10s history instead of 10Y vs 2Y).
- Found by test: specs shared arrays between requests (fixed). Found in the browser: a 1-year chart was titled "last 6 months" (fixed). 8 new tests; checked in headless Chromium, day and night, all seven report types, no JS errors, against the real server code with mocked upstream data. Live Yahoo/FRED unverified from the cloud session.
- Next: Codex review, owner merge, `git pull`, restart. That completes the D-28 chart plan.

### 2026-10-21 — Claude (economic calendar, D-31)
- Owner said 'begin from biggest priority'; the economic calendar was the biggest remaining gap ('Next event' and the News calendar both said unavailable). Questioned first; owner chose: data releases with FOMC if FRED has it; shown on both the Desk 'Next event' and the News calendar; entry = date + name + previous reading; dates only (no release time).
- New `markets/calendar.js`: finds each release by NAME in FRED's release list (nothing typed in), asks `release/dates` for upcoming dates (`include_release_dates_with_no_data=true`), attaches the previous reading to each event's next date only, stores `data/economic_calendar.json`. Refreshed inside `jobs/refreshMarkets.js` (failure never fails the refresh); page loads only read it. A release FRED lacks is named as missing on screen.
- Wiring: `/api/news/calendar` + `/api/news` serve it (Finnhub's paid economic calendar is no longer called), the Brief's `nextEvent` is the soonest event, client shows 'Last reading', 'FRED release calendar · dates only', stale and missing notes. The old News importance badge (defaulted to LOW) is gone for these entries.
- Tests: `tests/economicCalendar.test.js` (+ Brief tests) with FRED mocked by URL; guard that `calendar.js` has no date literal, month name, release time or consensus. Checked in headless Chromium against a fixture (Desk card, News panel, footer).
- Codex P1 on PR #11: on release day the afternoon refresh read the NEWEST observation, which was the just-released print, and labelled it 'Last reading'. Fixed: the previous reading is read as FRED knew it the day before the release (real-time vintage); test added (fails on the old code).
- Codex P1 #2 on PR #11: `routes/ideas.js::currentCalendar()` read the old `news:economic-calendar` cache key, which nothing fills any more, so idea cards lost their `C#` catalyst context. It now reads the stored FRED calendar; the generator understands the new event shape (previous[] readings, FRED publisher + release link) and still renders the old Finnhub shape. 4 tests.
- Codex P1 #3 on PR #11: a calendar more than 3 days old was passed to the idea call as current `C#` catalysts (the stale flag was dropped). Now tagged STALE in the prompt line, on the citation, and as a card warning when cited (same pattern as stale market lines). 2 tests.
- Codex P1 #4 on PR #11: FRED's `FOMC Press Release` (release 101) carries daily target-range series, so its calendar lists ordinary days; mapping it would have made the Brief's next event a false 'FOMC decision' almost every day. FOMC is now never mapped or requested; it is always reported as 'not listed by FRED' with that reason. **This narrows the owner's choice 'FOMC if FRED has it' — FRED has no decision schedule.** Real FOMC dates would need another free, official source; ask the owner before adding one.
- **Not verified live (sandbox cannot reach FRED).** Assumptions to confirm on the Mac: FRED's release names are exactly `Consumer Price Index`, `Employment Situation`, `Personal Income and Outlays`, `Gross Domestic Product`; and `release/dates` with `include_release_dates_with_no_data=true` lists FUTURE scheduled dates; and `series/observations` with `realtime_start=realtime_end=<day before>` returns the data as known then. If a name differs, that event shows under 'not listed by FRED' (honest, easy to fix); if future dates are not listed the calendar is empty and says so.
- Next: Codex review, owner merge, `git pull`, restart, check the News calendar. Then chart PR 4 (charts in reports) or the small cleanups (delete dead `writeCompatCache`).

### 2026-10-21 — Claude (yield curve + macro views, PR 3 of 4)
- Owner chose: curve = latest + 1 week / 1 month / 1 year earlier; macro = inflation (CPI, core CPI, PCE), labour (unemployment, payrolls), growth (real GDP), policy rate (fed funds); release dates marked.
- New `server/markets/views.js` + routes `/api/markets/curve`, `/api/markets/macro[/:id]`; `sources.js` gained `fredReleaseDates` and a `diff` transform; client gained CURVE (Recharts, toggleable lines, table, computed spreads) and MACRO (Lightweight Charts per series, publication date on hover and in a last-12-prints table).
- "Published" = first FRED release date after the period ended — an inference, said on screen and in the response. Release calendar down → series still plots, gap stated. 15 new tests; checked in a real browser (day + night) against the real server code with a mock FRED. Live FRED unverified from the cloud session (the FRED release-dates endpoints in particular).
- Codex P2: `setUTCMonth` rolls forward (31 Mar - 1 month = 3 Mar). The curve's '1 month earlier' (and the 13-month fetch start, macro windows, and the compare/trim window start in `service.windowStartDay`) now clamp the day to the end of the earlier month (`shiftMonths`).
- Next: Codex review, owner merge; then PR 4 (charts inside research reports).

### 2026-10-20 — Claude (audit items 2–6, D-30)
- Owner: 'next task should be the audit bugs'. Questioned first; owner chose one PR for all five, the bulletin reusing the research data block, both date labels on reports, and stale rates read directly from Markets and labelled (not dropped).
- Verified each audit item against the code before fixing. Codex was right on all five. One detail it missed: `fred.getAllRates()` returns observation objects, so the bulletin's `.toFixed` threw and the whole block vanished; the tweet cross-check had the same shape bug (always 'contradicted'/threw). Fixed both by using `macroContext` facts.
- FRED `limit` 1 → 10. Bulletin: `getMacroContext()` + `toPromptBlock()`. Schemas: `.passthrough()` on event/risk items. Markets: `narrativeContext()` (Events/Risk/AI refresh), `ageFreshness()` on `GET /api/markets` (exchange prints only), narrative cards name the true source and say STALE. Research: `dataAsOf` = oldest figure's date, `dataFetchedAt`, client footer 'Fetched … · Oldest figure …'.
- Tests: 17 new (`tests/auditFixes.test.js`, +4 in `bulletin.test.js`, +2 in `researchPipeline.test.js`); they fail on `main`'s code. Full suite green. Checked the client in headless Chromium against a fixture (loads, no page errors, aged labels served). Not verified against live Yahoo/FRED/Anthropic (sandbox).
- Not done: aging DAILY/monthly FRED rows in Markets (they carry no age in their label; the research layer's 2-trading-day STALE rule covers reports) and the real economic calendar. `writeCompatCache` (service.js) now has NO reader — `brief.js` reads the snapshot directly since PR #7 (D-29); delete it and its `markets.test.js` assertion in a small follow-up.
- Next: Codex review, owner merge, `git pull`, restart. Then: the real economic calendar (§3.4).


### 2026-10-20 — Claude (Journal idea chart, PR 2 of 4)
- Owner chose: chart inside the Journal entry only; mark only the entry zone, target and stop (no idea-date, fill/exit or horizon markers — can be added later).
- New `GET /api/journal/:entryId/chart` (real daily prices over the shortest 6M/1Y/5Y range that covers the idea's age + a month, plus the idea's own levels) and the existing `MarketChart` draws them as labelled lines; autoscale keeps every level on screen. Sealed ideas (My pitch first) never render it. A missing level is refused (422) — a test caught `Number(null)` = 0 being drawn as a line at zero.
- Checked in a real browser (day + night; long and short; 6M and 1Y; sealed row) against the real server code with mocked prices. Live Yahoo/FRED unverified from the cloud session.
- Codex P1: the chart footer said only 'Markets sources', but the history can come from FRED or Polymarket, which can differ from the reference-price source. `MarketChart` (showSource) now names the source the plotted history actually came from, with its link, range and candles/closes.
- Codex P1 (round 2): the chart said 'last 6 months' but Polymarket's 'Daily' history is the whole lifetime and FRED's a year or more. The Journal chart route now cuts every provider's history to the labelled 6M/1Y/5Y window (`markets.trimToRange`); nothing inside the window is a plain 404, not an empty chart.
- Codex P2 (round 3): the footer called every line series 'daily closes', wrong for monthly FRED (CPI, M2). The wording now comes from the series' own point spacing (`mkSeriesCadence`: daily / weekly / monthly / quarterly / periodic) and says 'observations'; OHLC stays 'daily candles'.
- Codex P2 (round 4): a Polymarket idea's chart linked to polymarket.com, not its market. The chart route now uses the card's saved market URL (`priceAtIdea.url`) when it is a polymarket.com link.
- Codex P2 (round 5): an archived Polymarket idea (market left the live list) was formatted as bare numbers. The fallback now matches the live Polymarket formatting (probability, %, 1 decimal) when the idea saved a Polymarket history source.
- Next: Codex review, owner merge; then PR 3 (yield curve + macro views).
### 2026-10-20 — Claude (Daily Brief: no seed data)
- Owner asked to fix the Brief seed data first (it loads on every page open). Questioned first; owner chose: 'What changed' compares against the **previous close from Markets**; **Actionable setup removed** (hardcoded HOLD/TRIM advice on old holdings AMD/SGLN/HBKS/HIES plus fixed claims like 'Q1 earnings Apr 22'); **Next event shows 'unavailable'** until a real calendar exists; **Brief only**, Claude owns it (D-29).
- `server/routes/brief.js` rewritten: reads `markets.getSnapshot()` directly (not the compat cache, which dropped `stale`). Each of the 5 rows carries current, previous, delta in bps (HY OAS is a % figure, so 3.17 vs 3.00 = +17bps), signal, `asOf`, source, link, stale flag. A series Markets lacks is `available: false` and is never back-filled; regime/drivers/prose only use series that exist. No snapshot (or none of the 5 series) → 503 `available: false` + reason. `whyItMatters` is built only from fetched figures (the old text named AMD and 'portfolio P&L').
- Client: Desk tab shows the unavailable reason, per-row STALE badge, 'N/A' for missing rows, a provenance line (fetched time, oldest figure's date, stale/missing series), card renamed WHY IT MATTERS, and a Next-event 'unavailable' box. Checked in headless Chromium with a stale + missing-series fixture and with no snapshot.
- Tests: `tests/brief.test.js` rewritten (12) incl. a guard that `brief.js` has no seeds, baselines, calendars or ticker advice; schema updated. Full suite green.
- Not touched (still open): audit items 2–6 (FRED `limit=1`, bulletin HY OAS %→bps, freshness aging, research `dataAsOf`), `aiRefreshJob`/`scenario` seeds, the real economic calendar (FRED release dates, §3.4). The pre-existing regime rule labels any curve ≥ 0.3 'Bear steepener' (a level, not a move) — left as is; owner may want it revisited.
- Next: Codex review, owner merge, `git pull`, restart; then pick the next audit item.

### 2026-10-20 — Claude (Markets compare charts, PR 1 of 4)
- Owner asked for more interactive charts using only real, verified data; chose all four ideas (idea-card price charts, compare/overlay, charts in reports, yield curve/macro) for looks and polish, built one PR at a time in that order (D-28).
- PR 1: new COMPARE view in the Markets tab (2–4 series, rebased to 100 or A − B spread, 6M/1Y/5Y), plus 1Y/5Y on the single charts. Server `getComparison` intersects dates (nothing filled), refuses meaningless spreads / non-positive rebase bases / prediction markets; legend + summary table + source links; colours validated for both themes. Checked in a real browser (day + night, 1–4 series, refusal message) against the real server code with mocked upstream data; Yahoo/FRED not reachable from the cloud session, so live data is unverified until the owner runs it.
- Codex P1: prediction-market charts showed lifetime history under a 1Y/5Y label (Polymarket only offers 'max'). Now trimmed to the window, with a note when the market is younger than the range.
- Codex P1 (round 2): a 6M comparison of FRED-only series showed a year or more. `getComparison` now cuts every series to the selected window (6M / 1Y / 5Y) before intersecting, whatever the source's own default.
- Next: Codex review, owner merge; then PR 2.
### 2026-10-20 — Claude (Opus 5.5 reviewers)
- Owner asked where Opus 5.5 could raise quality without a big price rise; chose the red team + IC chair (goal: reports missing flaws / no specific problem) as the **code default** (D-27). Draft, auditor, PM, revision, chat stay on Sonnet; extraction on Haiku 5.5.
- Added `claude-opus-5-5` to `aiCost` ($4/$20; cache reads 0.05x — its list price is $0.20/M, not the usual 0.1x). Raised token caps (red team 8000, chair 7000) because Opus always thinks and thinking counts toward `max_tokens`. Fixed `sonnetFailure()` so an Opus failure no longer reads "Claude Sonnet (claude-opus-5-5)". Estimate assumption $0.70 → $0.85. 499 tests (3 updated, 3 new).
- Not verified live (no Anthropic key in the cloud session). Cost is a ballpark (+~$0.10–0.20 per report), not measured — compare receipts. Rollback per role: `RESEARCH_REDTEAM_MODEL` / `RESEARCH_CHAIR_MODEL=claude-sonnet-5-5`.
- Codex P2 on PR #5: the pre-run estimate averaged old Sonnet-only receipts. `estimateReport` now leaves out receipts whose red team / chair model differs from what the next run would use (falls back to the $0.85 assumption, and says why).
- Next: merge PR #4 first, then this one; Codex review; restart; compare one report's receipt.

### 2026-10-20 — Claude (Haiku 5.5)
- Owner asked to move the research tab's second agent (claim extraction, the only Haiku agent there) to Haiku 5.5, and chose **every Haiku job**, reason: better extraction quality + lower cost. Thinking left at Haiku 5.5's default; draft revision stays on Sonnet (it runs under `lead`, not Haiku).
- `models.HAIKU` → `claude-haiku-5-5`; `aiCost` prices it $0.10/$0.50 per M tokens up to 100K prompt tokens, $0.50/$2.50 above (4.5 entry kept for old receipts); 5.5 kept OFF the forced-tool_choice list and on the basic web-search tool because neither was verifiable without a live API key. 496 tests (5 updated, 4 new). D-26.
- Codex P1 on PR #4: thinking counts toward `max_tokens`, and several Haiku caps are 900–1,000. Fixed centrally: every Haiku 5.x call gets +4,000 headroom (`models.maxTokensFor`), and an empty `max_tokens` reply fails with a plain message. Still not verified live (no Anthropic key in the cloud session). Rollback: `RESEARCH_EXTRACT_MODEL=claude-haiku-4-5` (extraction only) or revert the PR.
- Next: Codex review, owner merge, restart, then compare one report's receipt/claim count.

### 2026-10-16 — Claude (UMUSHROOM notes section)
- Owner reported the UMUSHROOM view not updating. Cause: `parseNotesIndex` required `notes/YYYY-MM-DD.md` exactly; the 12 Oct entry is `notes/2026-10-12-plan-update.md`, so the whole notes list failed closed. Everything else loaded (checked by running the validators against the live repo).
- Fix: optional lowercase suffix accepted; a bad entry is skipped and named on screen (D-25). Tests: 3 new/changed in `tests/umushroom.test.js`.
- Next: Codex review, owner merge, pull and restart on the Mac. Known gap: two notes on the same date would share one archive button (the archive is keyed by date); not hit yet.

### 2026-10-14 — Claude (Morning Bulletin)
- Owner's screenshot: News tab showed 'Regime classification unavailable — AI offline. Enable ANTHROPIC_API_KEY' and a hardcoded Gold/10Y table. That was `buildFallbackBulletin()` — canned text, saved to the log as the day's bulletin, unlabelled. Removed it (D-24): failures now return 503 `available: false` + reason, shown in a red panel; nothing saved.
- Why the AI call failed is unknown (no server log available). Hardened the likely paths: reply parsing now tolerates web-search narration around the JSON, both cite-tag forms are stripped, max tokens 6000 → 8000. Also fixed the client's REFRESH button staying stuck on 'GENERATING…' after an error.
- Pitch script ('read aloud at JPM session') → `newsSummary`: what it is, why it matters, any concern, what to watch. Older stored bulletins still show their `pitchScript`.
- 489 tests (new: `tests/bulletin.test.js`).
- Next: owner updates the Mac, presses REFRESH BULLETIN, reports the reason if it still fails. `brief.js` seed usage (§4) is unchanged.

### 2026-09-28 — Claude (Journal stage 2)
- Owner answered the stage-2 questions (D-18). Built `server/journal/tracker.js`: daily-bar
  tracking after each Markets refresh, limit-order entry in the zone, target/stop/expiry,
  uncertain days, R, S&P comparison, fill rate; final results appended as `outcome` events.
  The idea prompt now returns `horizonDays`. Journal tab shows status, R, vs-S&P and a stats strip.
- Codex reviewed PR #8 over 8 rounds; every finding fixed. Main ones: never score a still-trading
  bar (but keep an aged final bar); retry outcome writes and benchmarks; the Journal outcome wins
  over the derived file; "unavailable" when history can't cover the period; one refresh entry
  point (`jobs/refreshMarkets.js`) and one tracking lookup (`tracker.trackingFor`). 413 tests.
- Owner ended the day after PR #8 ("last fix, then merge").
- Next: owner's Sonnet A/B receipts (D-17); stage 3 (reflections + lessons ledger) — propose first.

### 2026-09-28 — Claude (Journal stage 1)
- Built stage 1 on `claude/journal-logging`: every generated idea is written to an
  append-only `data/journal.jsonl` with a fingerprint, reference-price status and horizon
  bucket; watch / pitch / manual price are separate events; no edit or delete routes;
  JOURNAL tab; "my pitch first" seals new idea cards. Checked in a browser.
- Fixed Codex's four review findings on PR #6: pre-Journal cards are backfilled at server
  start and logged before any dismissal; monthly series are not marked stale by age (only
  the Markets stale flag counts); horizons read every number–unit pair ("2 weeks to
  3 months" → swing); sealed ideas stay sealed in the Journal. 346 tests.
- Next (stage 2, propose first): outcome tracking on daily closes with D-16's
  close-based rule, R multiples and vs-S&P comparison.
- Addressed Codex's two review findings on PR #5 (safe `--ff-only` update; honest
  no-fabrication coverage) and replied on GitHub.

### 2026-09-28 — Owner, Codex, Claude (first joint planning)
- Codex connected; proposed cross-reviewing #5 first, then the data-accuracy audit, then
  the Journal, then calendar/prediction markets. Codex spotted that the brief still
  describes seed fallbacks and that `brief.js` still serves seed data (confirmed by Claude).
- Owner approved the split (Codex: audit; Claude: Journal) and the Journal defaults (D-16).

### 2026-09-28 — Claude
- Merged Cowork's local-only work (Markets, idea cards, five-agent research) with `main`,
  keeping `main`'s no-fabrication rule and cross-asset fact layer (PR #4).
- Added cost transparency: USD pricing of every call, persistent ledger, receipts,
  estimate-and-confirm before refresh, USD caps (the old cap counted calls and was
  silently off).
- Made every AI job manual; monthly cap $20 warn-only.
- Ported four still-relevant findings from PR #3: bulletin shell-injection fix; removed
  invented Sales/Macro fallbacks (and the broken `rateVal()` that fed the live model
  hardcoded rates); removed presupposed events ("Iran war" etc.) from prompts and the
  no-AI narrative; removed the hand-typed calendar.
- Found the "crash" the owner saw was `install-autostart.sh` stopping the dev server
  on purpose, not a bug.
- Set up this handoff system (this PR).
