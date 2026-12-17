# Remaining manual coverage

## Scope and source review

Completed **17 December 2026**, from baseline commit
`07d9b759d4b46903f6e83dfb3bb167574072cc76`: 111 workflows,
149 manual cases (114 Full, 19 Partial, 10 Defect-blocked, 6 Not automated),
and 11 previously confirmed findings.

Reviewed the unchanged tracked [original HTML](../app/questlab_qa_training_sandbox.html),
all three sheets of the [authoritative workbook](../references/QuestLab_Manual_Testing_Power_Shop_Executed.xlsx),
existing feature suites/helpers, prior mobile/accessibility evidence and the
[traceability matrix](test-traceability-matrix.md). A fresh read-only typed OOXML
extraction retained source cell addresses, values, types and cached formulas.
Neither original file was saved or modified. Original case IDs and report-sheet
defect relationships remain authoritative.

Six new workflows implement all six previously unautomated cases. Five existing
functional workflows gain missing natural-play or real-time checks; six existing
accessibility workflows are reused for cross-browser verification. The affected
keyboard setup correction also reran its seventh overlay-reachability workflow.
Only **18 unique workflows / 54 distinct desktop combinations** executed across
the separate runs below; repeated instances do not add coverage. The remaining
99 workflows were not run. Full-project discovery is not regression execution.

## Six newly implemented manual cases

| Original ID / worksheet row | Workflow and source expectation | Actual desktop result |
| --- | --- | --- |
| GA-S19-TC-001 / Grid Arena 100 | 1280×800 desktop: square board, readable statistics/controls, separated sibling regions, no horizontal overflow | Passed in all three engines |
| PS-S12-TC-001 / Power Shop 64 | Four products and both coupons: text bounds, prices, quantity controls, totals and reachable checkout without overlap/clipping | Passed in all three engines |
| PS-S07-TC-003 / Power Shop 35 | Natural first 2048 milestone: reward changes 250 to 350; UI Boost checkout leaves 260 | Passed in all three engines |
| PS-S08-TC-001 / Power Shop 37 | Normal play loses one life; pause at two, buy Heart, recover three without resuming | Passed in all three engines |
| PS-S08-TC-010 / Power Shop 46 | Normal play to two lives; paused mixed 240-Coin purchase gives life +1, Undo +2, multiplier 2x and timer +30 | Passed in all three engines |
| PS-S08-TC-012 / Power Shop 48 | Let original 120-second timer expire; buy Chrono after GAME_OVER without Play Again; completed game must not resume | Passed in all three engines |

Sources: [desktop-layout.spec.ts](../tests/functional/desktop-layout.spec.ts),
[natural-purchases.spec.ts](../tests/functional/natural-purchases.spec.ts),
[natural-play.helpers.ts](../tests/functional/natural-play.helpers.ts).
Layout checks combine measured text bounds, region separation, scroll/reachability
and reviewed screenshots. They cover the source's desktop viewport, not every
resolution or subjective visual property. Intended state overlays are not
misclassified as unwanted layout overlap.

## Review of all 19 Partial cases

| Original ID | Missing verification addressed or limitation reviewed | Current classification |
| --- | --- | --- |
| GA-S02-TC-004 | Real countdown samples after Start, retained original virtual ticks | Full |
| GA-S08-TC-001 | Five real elapsed seconds, approximately one decrement per second | Full |
| GA-S09-TC-002 | Paused real timer remains exactly unchanged for five seconds | Full |
| GA-S09-TC-005 | Three real pause/resume cycles, single countdown rate and unchanged board/moves | Full |
| GA-S17-TC-001 | Prior native Chromium swipe passes; WebKit synthetic handler coverage cannot verify native gestures. No unchanged gesture test rerun. | Partial |
| GA-S17-TC-002 | Prior native Chromium swipe passes; WebKit synthetic handler coverage cannot verify native gestures. No unchanged gesture test rerun. | Partial |
| GA-S17-TC-003 | Prior native Chromium swipe passes; WebKit synthetic handler coverage cannot verify native gestures. No unchanged gesture test rerun. | Partial |
| GA-S17-TC-004 | Prior native Chromium swipe passes; WebKit synthetic handler coverage cannot verify native gestures. No unchanged gesture test rerun. | Partial |
| GA-S17-TC-005 | Prior native Chromium swipe passes; WebKit synthetic handler coverage cannot verify native gestures. No unchanged gesture test rerun. | Partial |
| GA-S17-TC-006 | Prior native Chromium swipe passes; WebKit synthetic handler coverage cannot verify native gestures. No unchanged gesture test rerun. | Partial |
| GA-S20-TC-001 | Existing forward/reverse Tab reachability and source-order assertions reused | Partial |
| GA-S20-TC-002 | Existing focus-visible/outline/border/shadow checks reused in all desktop engines | Partial |
| GA-S20-TC-003 | Existing meaningful game-control names and landmark assertions reused | Full |
| GA-S20-TC-004 | Existing keyboard Pause/Resume/D-Pad activation assertions reused | Partial |
| PS-S08-TC-005 | Independent merge projection, natural spawned board, actual keyboard move and doubled score | Full |
| PS-S08-TC-009 | Real elapsed checkout time: before +30 minus elapsed, then continuing countdown | Full |
| PS-S12-TC-003 | Existing keyboard Add, quantity, coupon and checkout workflow reused | Full |
| PS-S12-TC-004 | Existing forward/reverse shop focus-style assertions reused in all desktop engines | Partial |
| PS-S12-TC-008 | Reviewed prior metric probe: width/DPR/visual scale unchanged; no new resize-only execution | Partial |

Eight Partial cases become Full based on original expected results passing in
Chromium, Firefox and WebKit. Four keyboard cases remain Partial after Firefox
failures and passing Chromium/WebKit runs; their assertions remain intact.
The two focus-style cases additionally inspect CSS indicators and selected
reviewed screenshots, not human-perceived visibility of every control in every state.
The six native-swipe gaps and actual-zoom gap remain Partial. Their previous
assertions, results and limitations are preserved, without redundant execution.
No screen-reader speech or native gesture claim is inferred from DOM/CSS proxies.

## Natural gameplay and timing methodology

The existing `openStable` helper enables the application's supported seed-42 RNG
through the QA UI. All seeded bugs remain disabled. Reproducibility does not
replace game actions: the solver issues actual Arrow key events, reads the rendered
board, and verifies score/move changes on every accepted move. No board, score,
balance, lives, RNG internals or timer is injected for these natural prerequisites.
An independent pure-array 2048 projection and five-move lookahead forecast the
documented deterministic spawns; unexpected UI/model divergence fails instead
of replacing the application state. This covers seed 42, not arbitrary random games.

An ignored strategy preflight simulated the policy before browser execution;
it was planning only, not execution evidence. Actual browser transcripts attach
each keyboard move, before/after board, score, lives, countdown and elapsed time.
The UI genuinely reached 2048, at **934 moves and score 20236**, in each engine.
Only the first reward was used; Undo was not used to farm milestones.

- chromium, milestone, PS-S07-TC-003: **934 moves**, 74.570s; final score 20236, lives 3, timer 46s.
- firefox, milestone, PS-S07-TC-003: **934 moves**, 57.236s; final score 20236, lives 3, timer 63s.
- webkit, milestone, PS-S07-TC-003: **934 moves**, 72.633s; final score 20236, lives 3, timer 48s.
- chromium, life-loss, PS-S08-TC-001: **141 moves**, 6.395s; final score 1432, lives 2, timer 114s.
- firefox, life-loss, PS-S08-TC-001: **141 moves**, 4.958s; final score 1432, lives 2, timer 116s.
- webkit, life-loss, PS-S08-TC-001: **141 moves**, 6.559s; final score 1432, lives 2, timer 114s.
- chromium, life-loss, PS-S08-TC-010: **141 moves**, 7.084s; final score 1432, lives 2, timer 113s.
- firefox, life-loss, PS-S08-TC-010: **141 moves**, 5.121s; final score 1432, lives 2, timer 115s.
- webkit, life-loss, PS-S08-TC-010: **141 moves**, 7.138s; final score 1432, lives 2, timer 113s.

The Heart and mixed scenarios assert the original paused board/score/moves are
preserved after purchasing, alongside every required effect and displayed stat.
They do not claim that the separately known deadlock recovery defect was fixed.
The natural expiry scenario takes the real two minutes. Chrono then leaves
GAME_OVER, increases the stopped display from 0s to 30s, and remains stopped after
another 2.1 real seconds. The workbook's broader revival-policy clarification
remains open; the specific no-automatic-resume expectation is verified.

Existing controlled-board/virtual-clock assertions were retained byte-for-byte
as assertion expressions in [grid-arena.spec.ts](../tests/functional/grid-arena.spec.ts)
and [power-shop.spec.ts](../tests/functional/power-shop.spec.ts). New real-time
observations use [real-time.helpers.ts](../tests/functional/real-time.helpers.ts)
and a separate browser context with the project's device/viewport options.
They sample the visible timer over five real seconds, preserve exactly zero
paused decrements and the workbook's ±1-second active display-sampling tolerance.
The active Chrono check additionally subtracts actual checkout/navigation time.
Global configuration remains unchanged; only the new long natural scenarios
receive local 155/160-second test timeouts to accommodate required real duration.

## Actual execution and setup correction

TypeScript validation passed before execution, after context isolation and after
the final optional-fixture correction.
Discovery found **117 Chromium workflows** overall and exactly **51 selected
instances / 17 per desktop engine**, plus **21 affected keyboard instances**,
with zero test attempts during discovery.
The JSON list reporter's discovery `skipped` count is not a runtime skip result.

| Corrected focused run | Total | Passed | Failed | Flaky | Skipped | Attempts |
| --- | --- | --- | --- | --- | --- | --- |
| chromium | 17 | 17 | 0 | 0 | 0 | 17 |
| firefox | 17 | 13 | 4 | 0 | 0 | 21 |
| webkit | 17 | 14 | 3 | 0 | 0 | 20 |
| Total | 51 | 44 | 7 | 0 | 0 | 58 |

Actual report duration: **1295.459s** including server/browser startup;
start timestamp **2026-12-17T13:39:52.829Z** (UTC).

| Source-precondition keyboard follow-up | Total | Passed | Failed | Flaky | Skipped | Attempts |
| --- | --- | --- | --- | --- | --- | --- |
| chromium | 7 | 7 | 0 | 0 | 0 | 7 |
| firefox | 7 | 3 | 4 | 0 | 0 | 11 |
| webkit | 7 | 7 | 0 | 0 | 0 | 7 |
| Total | 21 | 17 | 4 | 0 | 0 | 25 |

Follow-up duration: **143.963s**, start
**2026-12-17T14:02:06.785Z** UTC. These are separate actual executions, not a
combined report or duration. Both commands exit 1 for retained failures. One
worker, one retry; every failed test failed again on retry. No runner-level errors,
flaky or skipped tests. Latest-source traceability covers 54 desktop combinations
of 18 unique workflows: 50 passed, four retained Firefox failures.

### WebKit QA setup interaction and source preconditions

The first complete run exposed an unrelated prerequisite: after the QA seed
drawer closes in installed WebKit, BODY can remain unfocused and Tab unresponsive.
A fresh QuestLab page tabs normally; after the QA UI sequence, ten Tabs stayed
at BODY with document.hasFocus() false. bringToFront() did not resolve it.
The ignored webkit-questlab-probe.json records fresh/after-QA/bring-front modes
on the unchanged application using normal UI actions. A minimal local negative
control tabs normally in WebKit. This is a reproducible setup/application-browser
interaction, not a proven universal Safari defect or an invented manual bug ID.

The keyboard workbook cases do not require the seed drawer. The existing shared
helper now accepts optional { deterministic: false }, returning after its same
stable-build/bug-flag/grid assertions. Default callers retain the existing seed-42
setup; only the keyboard file opts out of the unrelated QA interaction. No
application focus code or assertion was changed. Only its seven affected
workflows were rerun across three engines. The earlier WebKit failures remain
in the earlier actual report; the specific drawer observation remains documented.

### Installed Firefox/Playwright keyboard limitation

Four accessibility workflows with unchanged assertions still failed in Firefox: GA-S20-TC-001,
GA-S20-TC-002, GA-S20-TC-004 and PS-S12-TC-004. The initial forward traversal
reached all 22 expected Grid Arena controls in source order, but after the last
control Firefox's injected Tab events cycled through BODY, the chat input, Send
and the last button instead of returning to the first control. The later focus
capture/control activation could not reach its target; the shop audit similarly
missed a required button after crossing that boundary. Chromium and WebKit passed
with the keyboard source preconditions in the follow-up.

A separate ignored negative-control diagnostic used only a local inline page
with First button, input and Last button; it contained no QuestLab code and was
not a manual test or counted workflow. The same installed headless Firefox stack
focused First → input → Last → BODY, then input → Last → BODY repeatedly, skipping
First after wraparound. Calling `bringToFront()` did not resolve it; document focus
remained true. The raw `focus-probe.json` records both modes, and failed retry
trace attachments retain the actual QuestLab traversal audit. This supports a
browser/automation limitation, not a newly invented QuestLab defect. No browser
preference, application focus code, dependency or assertion was altered to bypass
it. GUI Firefox/hardware keyboard behavior was not verified. The four source
cases stay Partial, and the failures remain visible in the actual HTML report.

The first default-sandbox launch failed with `spawn EPERM` before any test ran.
The first permitted browser run was then interrupted after a genuine test-helper
mistake: a second page was assumed to have real time, but Playwright installs a
clock for the entire browser context. Countdown and repeated-cycle checks failed
because that second page was also frozen. The log records nine completed passes,
three completed failed attempts and an interrupted retry; this is not a completed
suite or an application defect. The `desktop/` results JSON/HTML belongs to the
zero-test EPERM launch, not those later partial browser attempts. Both logs and
artifacts remain local, and no combined fabricated report is supplied.

Real observations were moved into separate contexts; the original assertions and
tolerance were preserved. The corrected selected run was executed to obtain one
complete machine-readable report for all three engines. The subsequent keyboard
fixture correction required only that affected file to run again; functional
tests were not repeated. No full regression or unrelated defect suite was run.

## Coverage and defects

| Classification | Baseline | Current |
| --- | --- | --- |
| Full | 114 | 128 |
| Partial | 19 | 11 |
| Defect-blocked | 10 | 10 |
| Not automated | 6 | 0 |
| Total original manual cases | 149 | 149 |

Workflows: **111 + 6 = 117**. Browser instances and repeated execution attempts
do not add workflows or manual cases. Only 19 case rows received new execution
evidence, including the overlay-reachability subset; the unrelated 130 rows, original IDs/scenarios, prior coverage fields,
defect mappings and historical result strings remain unchanged. All 19 Partial
rows were reviewed, including the seven left unchanged because their limits are
unresolved. Full is **128/149 (85.9%)**, not 100% manual verification.

The **11 confirmed findings and 10 Defect-blocked cases remain unchanged**.
No new QuestLab defect was confirmed; the installed Firefox keyboard limitation
is documented separately and its genuine test failures remain. Existing
BUG-01/02/03/04/05/06, T3-NEW-01, MOB-NEW-01/02/03 and A11Y-NEW-01 remain open;
their failing application contracts were not retested or downgraded here.
The passing GA-S20-TC-005 action-reachability subset does not resolve BUG-04's
stronger historical focus/dialog/live contract. No assertions were marked expected-to-fail,
skipped, removed or weakened to obtain these results.

## Commands and local artifacts

Run from the repository root. Use fresh output destinations for future executions:
Playwright can replace output directories. The exact selected files and grep
are below; the existing wrapper keeps binaries/cache/profiles/temp on drive D.

```powershell
npm run typecheck
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/remaining-coverage/discovery-all.json'
npm test -- --project=chromium --list --reporter=json
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/remaining-coverage/discovery-selected.json'
$scope=@('tests/functional/desktop-layout.spec.ts','tests/functional/natural-purchases.spec.ts','tests/functional/grid-arena.spec.ts','tests/functional/power-shop.spec.ts','tests/accessibility/keyboard.spec.ts')
$filter='GA-S19-TC-001|PS-S12-TC-001|PS-S07-TC-003|PS-S08-TC-001|PS-S08-TC-010|PS-S08-TC-012|GA-S02-TC-004|GA-S09-TC-002|GA-S09-TC-005|PS-S08-TC-005|PS-S08-TC-009|GA-S20-TC-00[1-4]|PS-S12-TC-00[34]'
npm test -- @scope --project=chromium --project=firefox --project=webkit --grep $filter --list --reporter=json
$env:PLAYWRIGHT_HTML_OUTPUT_DIR='.temp/remaining-coverage/corrected/html-report'
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/remaining-coverage/corrected/results.json'
npm test -- @scope --project=chromium --project=firefox --project=webkit --grep $filter --output=.temp/remaining-coverage/corrected/artifacts
node scripts/playwright.cjs show-report .temp/remaining-coverage/corrected/html-report
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/remaining-coverage/keyboard-discovery.json'
npm test -- tests/accessibility/keyboard.spec.ts --project=chromium --project=firefox --project=webkit --list --reporter=json
$env:PLAYWRIGHT_HTML_OUTPUT_DIR='.temp/remaining-coverage/keyboard-source-preconditions/html-report'
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/remaining-coverage/keyboard-source-preconditions/results.json'
npm test -- tests/accessibility/keyboard.spec.ts --project=chromium --project=firefox --project=webkit --output=.temp/remaining-coverage/keyboard-source-preconditions/artifacts
node scripts/playwright.cjs show-report .temp/remaining-coverage/keyboard-source-preconditions/html-report
```

Raw `desktop/`, `corrected/` and `keyboard-source-preconditions/` outputs, console logs, typed workbook review,
discovery JSON, transcripts/attachments, preservation hashes, coverage/evidence
manifests and analysis stay ignored under `.temp/remaining-coverage/`.
The default reports and all prior cross-browser, diagnostics, mobile and
accessibility archives/images are hash-preserved. New manually created real-time
contexts attach timer JSON and selected screenshots; managed fixture contexts
retain the unchanged global failure-video/retry-trace policies. The four Firefox
failures have initial/retry screenshots and videos, plus retry traces; their
trace archives were read for traversal attachments. No visual Trace Viewer or
human screen-reader session is claimed.

## Reviewed evidence and remaining limits

Both actual HTML reports were opened and captured; all 14 published PNGs
were decoded and visually reviewed. Test images are exact, unedited attachment
copies. Full-page images may include sticky UI in its capture-time position.

The WebKit milestone/mixed full-page captures show lower tile edges extending
beyond the board wrapper. No dedicated dense-board geometry check was run;
this remains an unconfirmed visual observation, including possible capture/reflow
effects. The desktop-layout result covers the source case's initial view, not
every game state. This observation is not counted as a new confirmed defect.

- [desktop grid chromium](../screenshots/remaining-coverage/desktop-grid-chromium.png)
- [desktop shop webkit](../screenshots/remaining-coverage/desktop-shop-webkit.png)
- [2048 chromium](../screenshots/remaining-coverage/2048-chromium.png)
- [2048 firefox](../screenshots/remaining-coverage/2048-firefox.png)
- [2048 webkit](../screenshots/remaining-coverage/2048-webkit.png)
- [reward funded checkout](../screenshots/remaining-coverage/reward-funded-checkout.png)
- [natural heart recovery](../screenshots/remaining-coverage/natural-heart-recovery.png)
- [natural mixed effects](../screenshots/remaining-coverage/natural-mixed-effects.png)
- [post game no revival](../screenshots/remaining-coverage/post-game-no-revival.png)
- [firefox tab wrap failure](../screenshots/remaining-coverage/firefox-tab-wrap-failure.png)
- [webkit qa tab failure](../screenshots/remaining-coverage/webkit-qa-tab-failure.png)
- [focus shop webkit](../screenshots/remaining-coverage/focus-shop-webkit.png)
- [html report](../screenshots/remaining-coverage/html-report.png)
- [keyboard report](../screenshots/remaining-coverage/keyboard-report.png)

Remaining limits: installed Firefox/Playwright Tab wrap, WebKit QA setup focus interaction; native WebKit/physical-device swipes; actual browser 200% zoom;
human screen-reader speech; every-control human visual focus assessment; arbitrary
random gameplay, additional viewports and broader regression. The workbook's
post-game revival-policy clarification and all known defects remain open. These
limits are explicit; no full WCAG compliance or full regression readiness is claimed.
Original HTML/Excel, dependencies, lockfile, configuration, storage settings and
all 39 previously published images remain unchanged and tracked as before.
