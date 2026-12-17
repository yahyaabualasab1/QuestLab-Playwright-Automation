# End-to-end user journeys

## Scope and application analysis

Implemented **17 December 2026**, from baseline
`ea9fcfc806f3bacaac8dbb45cffd1b8148f0d82e`: 117 workflows, 149 manual cases
(128 Full, 11 Partial, 10 Defect-blocked, 0 Not automated), 11 confirmed findings.
The unchanged tracked [original HTML](../app/questlab_qa_training_sandbox.html),
all three worksheets of the [manual workbook](../references/QuestLab_Manual_Testing_Power_Shop_Executed.xlsx),
existing tests/helpers and [traceability](test-traceability-matrix.md) were reviewed.
Fresh typed, read-only OOXML analysis retained source coordinates/types/values;
neither original was saved or modified.

QuestLab is a single local HTML application. Cart, wallet, game and leaderboard
share in-memory application state; purchases immediately apply lives, Undo
charges, multiplier and time. There is no separate persistent owned-products
inventory. The displayed API JSON, network telemetry and score-persistence logs
are simulated local logic, not HTTP backend calls. External Tailwind/Google Fonts
remain real page resources. No real API, database or payment integration is claimed.

Five `@e2e` workflows add cross-section continuity and post-purchase gameplay,
without repeating product/catalog/coupon data-variation suites. Existing
[UI helpers](../helpers/questlab.helpers.ts),
[natural-play strategy](../tests/functional/natural-play.helpers.ts), pure merge
projection and screenshot/JSON attachment helpers are reused unchanged.
The new [journey helpers](../tests/e2e/journey.helpers.ts) compose those utilities;
they never arrange boards, inject score/balance or invoke application functions.

## Journeys and actual behavior

| Journey | User flow and verified outcome | Actual result |
| --- | --- | --- |
| E2E-01 | Start/merge/pause; Undo + Chrono basket survives Leaderboard/game visits; checkout 90 leaves 160; paused timer +30 and Undo +2; resumed merge is undone, leaving two charges | Chromium passed |
| E2E-02 | Naturally reach 2048 and 350 Coins; buy Undo + Boost for 130, leaving 220; inventory survives navigation; resumed merge scores 2× base points; one reward/purchase event | Chromium passed |
| E2E-03 | Natural moves/Undo; Game Over; publish positive score; five sorted leaderboard rows match simulated JSON; saved score persists through Play Again; default inventory must reset | Chromium failed BUG-02, including retry |
| E2E-04 | Natural life loss; paused 280-Coin basket rejected without state changes; both coupons reduce it to 250; exact-balance checkout applies all four effects; resumed boosted merge/Undo works; zero wallet/cart/coupons persist | Chromium passed |
| E2E-05 | Native taps start/play/pause; pending cart survives section visits; Undo×2 + Heart costs 140, leaves 110; five charges granted in total; resume and Undo recover a real move, leaving four charges | Mobile Chrome and Mobile Safari passed |

Source files: [desktop-journeys.spec.ts](../tests/e2e/desktop-journeys.spec.ts),
[mobile-journey.spec.ts](../tests/e2e/mobile-journey.spec.ts).
Pauses stabilize exact timer/state comparisons. Active-time equality is not
assumed between protocol reads. Assertions compare displayed score/moves/lives/
multiplier/charges with state, independently project merge points, verify wallet
arithmetic and exact purchase payloads, and check cart/coupon clearing and retention.
Transactions and analytics are local application events, not backend evidence.

E2E-02 performs the long strategy **once**: 934 real keyboard moves,
score 20236, 2048 on the rendered board, 65.745s of
natural play. Supported seed-42 mode is enabled through the existing QA UI;
no RNG internals are overwritten. E2E-04 reaches two lives naturally through
the same existing policy; no console prerequisites are used.

E2E-03 reuses the existing virtual-clock helper to execute the original timer
callbacks through expiry, avoiding another two-minute wall-clock wait on every
attempt. Moves and score generation still use real UI input. This is lifecycle
verification, not a new wall-clock countdown claim. The helper's fixed date is
15 December 2026; application timestamps in that journey's images reflect virtual
time, while report execution timestamps below are real 17 December timestamps.

The mobile journey uses native Playwright taps for all game/purchase/navigation
actions, including D-Pad play. It has no synthetic swipe or typed input and does
not prove native swipe handling, physical hardware or an OS on-screen keyboard.
It starts fresh without the unrelated QA drawer/seed interaction, using the
existing optional helper mode. Pixel 5 and iPhone 12 are configured emulations.

## Actual execution

TypeScript validation passed. Discovery found **122 Chromium project workflows**
overall (list only), exactly four Chromium desktop E2E instances and two mobile
E2E instances. All five new workflow titles have `@e2e`. Discovery made zero
attempts; the list reporter's skipped count is not a runtime skip result.

| Actual execution | Total | Passed | Failed | Flaky | Skipped | Attempts | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Chromium desktop journeys | 4 | 3 | 1 | 0 | 0 | 5 | 112.677s |
| Mobile Chrome + Mobile Safari | 2 | 2 | 0 | 0 | 0 | 2 | 41.433s |

Desktop start: 2026-12-17T14:38:07.570Z UTC; mobile start:
2026-12-17T14:40:19.362Z UTC. Each mobile project passed its one journey.
Both runs were headless, one worker, with the unchanged configured one retry.
Desktop exited 1 for BUG-02; mobile exited 0. No runner-level errors or timeouts.
The only repeated runtime attempt was the configured retry of E2E-03; no passing
journey or long reward playthrough was rerun. No full regression or existing test
was executed. These are separate reports/durations, not a fabricated combined run.

## Retained defect and coverage

Workbook **BUG-02**, related to **GA-S12-TC-004** (Grid Arena row 65): Play Again
must restore default statistics, including one Undo charge. Both E2E attempts
observed **0 instead of 1** after consuming the initial charge, ending the game,
publishing the final score and restarting. The assertion remains a genuine
failure. A soft assertion allows subsequent leaderboard-retention checks to run;
it still fails the test. No skip, expected-failure marker, app fix or weakened
expectation was used. Score publication, ordering, saved-row retention and other
new-session defaults passed on both attempts.

This corroborates an existing finding; the confirmed finding count remains **11**.
No new application defect was confirmed in this focused scope. Existing mobile,
accessibility, Firefox Tab-wrap and WebKit QA setup/visual limitations remain
documented in earlier reports and were not retested or downgraded here.

| Journey | Related original IDs (context, not new Full coverage) | Integrated scope |
| --- | --- | --- |
| [E2E-01](../tests/e2e/desktop-journeys.spec.ts) | GA-S09-TC-001, GA-S09-TC-004, PS-S08-TC-003, PS-S09-TC-001 | Pending basket → Leaderboard → paused game → checkout → resumed merge/Undo |
| [E2E-02](../tests/e2e/desktop-journeys.spec.ts) | GA-S13-TC-001, PS-S07-TC-003, PS-S08-TC-005 | Natural 2048 reward → two products → resumed boosted gameplay |
| [E2E-03](../tests/e2e/desktop-journeys.spec.ts) | GA-S12-TC-003, GA-S12-TC-004, GA-S12-TC-005 | Game Over → publish score → verify leaderboard → Play Again; BUG-02 retained |
| [E2E-04](../tests/e2e/desktop-journeys.spec.ts) | PS-S09-TC-004, PS-S08-TC-010, PS-S08-TC-005 | Rejected checkout → coupons across sections → mixed effects → resumed merge/Undo |
| [E2E-05](../tests/e2e/mobile-journey.spec.ts) | GA-S16-TC-001, GA-S16-TC-002, GA-S16-TC-003, GA-S16-TC-004, PS-S08-TC-003, PS-S09-TC-001 | Native D-Pad/UI taps → pending cart → purchase → resumed gameplay recovery |

Related IDs are contextual links, not claims that every source step/data variant
was repeated. For example E2E-02 buys two products for 130, whereas the original
PS-S07-TC-003 case buys one Boost for 90; its earlier three-engine evidence is
retained. Mobile D-Pad selection depends on the observed board, so this is not
new evidence for every directional/swipe variation. Every original manual row
and historical result is unchanged; the E2E mapping is appended separately.

Coverage remains **128 Full, 11 Partial, 10 Defect-blocked, 0 Not automated**
of 149. Five new journeys increase workflows **117 → 122**; mobile/browser
instances and the failure retry do not add workflow/manual-case counts. This
Chromium-plus-mobile phase does not close three-desktop-engine, native gesture,
screen-reader, visual focus or actual browser zoom gaps. BUG-02 stays blocked.

## Commands and raw artifacts

Run from the root using fresh output directories for future runs; Playwright can
replace output folders. Existing wrappers/storage settings remain unchanged.

```powershell
npm run typecheck
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/e2e/discovery-all.json'
npm test -- --project=chromium --list --reporter=json
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/e2e/discovery-desktop.json'
npm test -- tests/e2e/desktop-journeys.spec.ts --project=chromium --list --reporter=json
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/e2e/discovery-mobile.json'
npm test -- tests/e2e/mobile-journey.spec.ts --project=mobile-chrome --project=mobile-safari --list --reporter=json
$env:PLAYWRIGHT_HTML_OUTPUT_DIR='.temp/e2e/desktop/html-report'
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/e2e/desktop/results.json'
npm test -- tests/e2e/desktop-journeys.spec.ts --project=chromium --output=.temp/e2e/desktop/artifacts
$env:PLAYWRIGHT_HTML_OUTPUT_DIR='.temp/e2e/mobile/html-report'
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/e2e/mobile/results.json'
npm test -- tests/e2e/mobile-journey.spec.ts --project=mobile-chrome --project=mobile-safari --output=.temp/e2e/mobile/artifacts
node scripts/playwright.cjs show-report .temp/e2e/desktop/html-report
node scripts/playwright.cjs show-report .temp/e2e/mobile/html-report
```

Raw reports/results, logs, snapshots, state/merge journals, natural-play transcript,
automatic failure screenshots/videos and the retry trace stay local and ignored
under `.temp/e2e/` on drive D. No trace/video playback or Trace Viewer inspection
is claimed. Default reports and all prior archives/images are hash-preserved.

## Reviewed evidence and limits

Both actual HTML reports were opened and captured. Eleven selected PNGs were
decoded and visually reviewed; test images are exact unedited attachment copies.
Full-page captures can preserve sticky UI at its capture-time position and
transient animations; state assertions and journals provide the behavioral evidence.

- [pause purchase resume undo](../screenshots/e2e/pause-purchase-resume-undo.png)
- [earned 2048 reward](../screenshots/e2e/earned-2048-reward.png)
- [reward products used](../screenshots/e2e/reward-products-used.png)
- [published final score](../screenshots/e2e/published-final-score.png)
- [BUG 02 restarted inventory](../screenshots/e2e/BUG-02-restarted-inventory.png)
- [coupon mixed effects](../screenshots/e2e/coupon-mixed-effects.png)
- [coupon effects used](../screenshots/e2e/coupon-effects-used.png)
- [mobile chrome journey](../screenshots/e2e/mobile-chrome-journey.png)
- [mobile safari journey](../screenshots/e2e/mobile-safari-journey.png)
- [desktop html report](../screenshots/e2e/desktop-html-report.png)
- [mobile html report](../screenshots/e2e/mobile-html-report.png)

Limitations: no real backend/database/payment or persistence across reloads;
no Firefox/desktop WebKit E2E run; emulated mobile native taps rather than real
hardware/swipes; one deterministic reward path; virtual expiry in E2E-03;
no full regression, screen-reader session, real browser zoom or WCAG claim.
The original HTML/Excel, existing tests/helpers, configuration, dependencies,
storage and all 53 prior published PNGs remain unchanged. Only the E2E placeholder
was replaced; no prior suite was modified.
