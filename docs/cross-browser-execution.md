# Desktop functional and defect execution (historical Task 3)

> Current repository setup: the unchanged [QuestLab HTML](../app/questlab_qa_training_sandbox.html) and [manual testing workbook](../references/QuestLab_Manual_Testing_Power_Shop_Executed.xlsx) are now included in Git. Follow the [current clone-and-run instructions](../README.md#application-and-testing-reference). Statements below about obtaining separate copies, exclusions or unpublished originals describe the earlier policy at the time of the recorded work; historical commands, results and evidence are preserved.


> Historical execution record: the results below were obtained on 15 December 2026, before the 16 December 2026 structural refactoring. Original task names and commands are retained as provenance. Markdown links and the implementation table point to current locations. No runtime tests were rerun for this refactor.

Current equivalent command (not executed during refactoring):

```powershell
npm test -- tests/functional tests/regression --project=chromium --project=firefox --project=webkit
```


## Reference methodology and scope

Authoritative reference: local, ignored
`references/QuestLab_Manual_Testing_Power_Shop_Executed.xlsx`. The user confirmed
this filename replaces the earlier requested filename. Every nonempty row of
every worksheet was read, including preconditions, steps, data, expected/actual
results, execution summaries and bug reports. The workbook was read directly
from OOXML without saving or modifying it or adding dependencies.

| Worksheet | Manual cases | Other reference records |
| --- | --- | --- |
| Grid Arena | 89 | 20 scenarios and prior results |
| Power Shop | 60 | 12 scenarios, execution summary and limitations |
| Bug Reports | 0 | 6 previously reported defects |
| Total | 149 unique cases | 32 scenarios |

The [traceability matrix](test-traceability-matrix.md) contains every
original case ID, source scenario, feasibility, previous automation overlap,
current test reference, coverage/execution, defect relationship and planned stage.
Only an accidental surrounding space in one source ID is trimmed for matching.
The Bug Reports worksheet is authoritative where inline result notes disagree
about bug numbers. Workbook `BUG-01` identifiers are distinct from seeded
application `BUG_01` flags.

Initial review found two fully covered manual cases in Task 2, eight partial
overlaps, and 139 cases without direct prior case coverage. Setup and Task 1
network/navigation assertions alone do not satisfy any complete manual case.
Earlier suites are preserved and were not rerun during Task 3.

## Implementation

| File | Purpose |
| --- | --- |
| [tests/functional/grid-arena.spec.ts](../tests/functional/grid-arena.spec.ts) | Menu/start state, board dimensions/rendering, four directions, merging/scoring, invalid moves, statistics, virtual-time timers, pause/resume, Undo, lives/Game Over, milestone, keyboard/D-Pad, events and score submission. |
| [tests/functional/power-shop.spec.ts](../tests/functional/power-shop.spec.ts) | Catalog, all product additions, quantity/removal, calculations, coupon variations, checkout/balance boundaries, power-up effects, cart persistence, telemetry, quantity 50, invalid markup, localization and input isolation. |
| [tests/regression/known-defects.spec.ts](../tests/regression/known-defects.spec.ts) | Separate reproductions of workbook BUG-01, BUG-02 and BUG-03 on the stable build. Correct expectations remain failing assertions. |
| [helpers/questlab.helpers.ts](../helpers/questlab.helpers.ts) | Shared UI operations, typed state inspection, explicitly labeled arranged-board prerequisites, deterministic mode and virtual-clock setup. |

Every test title contains its original manual ID(s); combined workflows only group
closely related cases. Each test gets a fresh browser context and document. Five
essential workflows use `@smoke`. No new framework or dependency was introduced.

### Controlled prerequisites versus UI actions

The existing QA checkbox enables the supported deterministic seed through the
UI. Each fresh test verifies Build 1.0 (Stable) and that every seeded-bug flag is
disabled. No intentionally enabled seeded-bug scenario is mixed into this suite.

Grid cases that require an arranged board use a labeled `test.step()` to set
the board/state prerequisite and refresh the actual rendering. The tested move,
pause, resume, Undo, restart, purchase and checkout actions still use the UI.
Assertions inspect rendered values and compare state where relevant; no modified
application response or replacement game algorithm is used.

`page.clock` advances the original timer callbacks without fixed wall-clock
sleeps. Real-time scheduler accuracy is not claimed: the five corresponding
manual cases remain partial in the matrix. The multiplier integration case
PS-S08-TC-005 also remains partial because it uses a controlled merge prerequisite.
Cases explicitly requiring normal gameplay to reach 2048/two lives are deferred
rather than falsely covered through console setup.

## Execution

From the repository root with the authorized original HTML present locally:

```powershell
npm run typecheck
npm test -- tests/task3-cross-browser --project=chromium --project=firefox --project=webkit
npm run report
```

The existing configuration starts/stops the local server, uses one worker, and
keeps all downloads/profiles/artifacts in project-local storage. Mobile projects
are excluded. Reports, traces, videos and detailed JSON stay local and ignored.

Diagnostic runs were stopped after identifying a test-clock race
(pausing at a just-passed timestamp) and an unreliable forced click on the
visually clipped deterministic checkbox in Firefox. The helper now uses a fixed
future clock target and keyboard activation of the switch, then verifies it is checked.
Coupon error assertions were also kept to the manual requirement (an error plus
no HTML insertion), rather than requiring an unspecified literal echo format.
The final complete run results are below. Stopped diagnostic runs are excluded
from these totals; no application expectation was relaxed to obtain a pass.

## Actual results and coverage

TypeScript validation passed. The final run began **15 December 2026 at 16:07:51
(Asia/Jerusalem)** and completed in **32.4 minutes (1,944.3 seconds)**.

| Desktop project | Total workflows | Passed | Failed | Flaky | Skipped | Observed elapsed span |
| --- | --- | --- | --- | --- | --- | --- |
| Chromium | 77 | 73 | 4 | 0 | 0 | 11m 41.1s |
| Firefox | 77 | 73 | 4 | 0 | 0 | 9m 29.9s |
| WebKit | 77 | 73 | 4 | 0 | 0 | 11m 01.1s |
| Total | 231 | 219 | 12 | 0 | 0 | 32.4m including overall startup |

Per-project elapsed spans run from the first attempt's start to the last
attempt's end, include retries and intervening worker restarts, and exclude
overall server/startup overhead. Each project had 81 attempts because its four
failed workflows were retried once. These are environment-dependent functional
execution timings, not performance benchmarks.

All three engines reproduced the same four application findings. The command
correctly exited with status 1; no failing assertions were converted to expected
failures or skips. The final run had no unresolved prerequisite/interaction
failures. One Chromium retry of GA-S12-TC-004 also recorded a **45-second context
teardown timeout after the primary Undo assertion failed**. This secondary
runner/artifact cleanup issue remains documented separately; it is not another
application defect. The report records no top-level runner errors.

### Manual-case coverage

The 77 new workflows reference **123 original manual IDs** (73 Grid Arena and
50 Power Shop), often grouping related assertions in one workflow:

| Coverage category | Manual cases |
| --- | --- |
| Full expected-result verification across all three desktop engines | 113 |
| Partial: virtual-time/wall-clock distinction or controlled merge prerequisite | 6 |
| Implemented, blocked by confirmed application defects | 4 |
| Not automated in this stage | 26 |
| Total reference cases | 149 |

Full verified coverage increased from 2 to 113 cases: **111 newly fully verified
manual cases**. There are 121 new or expanded case implementations beyond the two
previously fully covered cases. All exact IDs and their individual statuses are
listed in the matrix; 100% manual coverage is not claimed.

The six partial cases are GA-S02-TC-004, GA-S08-TC-001, GA-S09-TC-002,
GA-S09-TC-005, PS-S08-TC-005 and PS-S08-TC-009. Therefore **36 manual cases remain
short of full verification**: six partial, four defect-blocked and 26 unimplemented.

## Known and newly observed defects

Workbook BUG-01, BUG-02 and BUG-03 are tested with their correct expectations;
they are not marked expected-failure, skipped or rewritten to match defects.
BUG-04 (overlay accessibility), BUG-05 (320px header clipping) and BUG-06
(ambiguous accessible product-action names) remain recorded for later specialist
accessibility/mobile review rather than claimed reproduced by desktop checks.

| Classification / ID | Original case | Expected behavior | Observed in Chromium, Firefox and WebKit |
| --- | --- | --- | --- |
| Existing BUG-01 | GA-S11-TC-003 | Remaining lives permit recovery to a playable board. | Lives became 2, but the full board still had no legal move. |
| Existing BUG-02 | GA-S12-TC-004 | Play Again restores default statistics including one Undo charge. | The new game retained zero Undo charges after the previous charge was used. |
| Existing BUG-03 | GA-S13-TC-004 | Repeating the same milestone through Undo does not pay again under the workbook rule. | Balance increased from 350 to 450 on the repeated 2048 merge. |
| New T3-NEW-01 | PS-S11-TC-003 | Rejected markup does not insert HTML into the page. | `<b>QUEST10</b>` created one bold HTML element in the invalid-coupon notification, despite the coupon being rejected and the total remaining 60 Coins. |

T3-NEW-01 is a DOM HTML-insertion finding, not a claim of demonstrated script
execution. The workbook recorded PS-S11-TC-003 as Pass; current automated DOM
verification contradicts that outcome while retaining its expected result.
Reward/Undo ownership policies have clarification notes in the source; the tests
preserve the workbook's expected behavior pending a specification change.

## Reviewed evidence and local artifacts

| Evidence | Content |
| --- | --- |
| [HTML report](../screenshots/cross-browser/html-report.png) | Overall 231 / 219 passed / 12 failed / zero flaky or skipped. |
| [Chromium](../screenshots/cross-browser/chromium.png) | Four failed entries filtered to Chromium. |
| [Firefox](../screenshots/cross-browser/firefox.png) | Four failed entries filtered to Firefox. |
| [WebKit](../screenshots/cross-browser/webkit.png) | Four failed entries filtered to WebKit. |
| [BUG-01](../screenshots/cross-browser/BUG-01-deadlock.png) | Full board and remaining lives after failed recovery. |
| [BUG-02](../screenshots/cross-browser/BUG-02-play-again.png) | New game showing zero Undo charges. |
| [BUG-03](../screenshots/cross-browser/BUG-03-duplicate-reward.png) | Repeated milestone and 450-Coin balance. |
| [T3-NEW-01](../screenshots/cross-browser/T3-NEW-01-coupon-markup.png) | Rejected markup rendered in the notification. |

Project-filtered screenshots retain the report's global totals in the header;
their four filtered entries provide per-engine defect evidence. Captures are
actual rendered report/application views and were visually inspected. Application
defect captures come from Chromium's first attempts in the final run.

The complete HTML report, JSON results, videos, traces and failure screenshots
remain local in `playwright-report/` and `test-results/`, with a preserved copy
under `.temp/task3-final-run/`. Only the eight reviewed PNGs are published.

## Remaining coverage and limitations

The matrix distinguishes full verification, partial checks, defect-blocked cases
and unimplemented cases. The remaining work includes mobile swipes, supported
screen-size/readability checks, accessibility/real browser zoom, long normal UI
gameplay prerequisites and natural-duration post-game purchasing. Tasks 4-7 and
the Final Practical have not been implemented.

External Tailwind and unmocked fonts remain network dependencies. Virtual time
does not establish real elapsed-time accuracy. Internal state fixtures do not
prove that a player can reach the same prerequisite through normal gameplay.
The source contains simulated API/telemetry labels, not an HTTP backend.

The original HTML and Excel workbook remain unchanged, local and unpublished.
Existing suites, Playwright configuration, dependency declarations and storage
settings remain unchanged.
Only concise traceability summaries, implementation and reviewed evidence are
intended for publication, not workbook rows or proprietary reference files.
