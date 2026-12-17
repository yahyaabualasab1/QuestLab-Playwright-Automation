# QuestLab QA Automation

A feature-based Playwright and TypeScript project for functional, network,
mocking, diagnostics, mobile, accessibility, integrated E2E and defect regression testing of the local QuestLab QA Training Sandbox.
Developed during **ITG QA Engineering, Week 12, Module 22: Playwright Automation
Advanced**. Historical training-task records are retained under `docs/`.

Stack: Node.js 24, Playwright Test 1.66.0 and TypeScript 5.9.3.

## Final delivery — 17 December 2026

**122 workflows; 355 applicable instances executed: 320 passed, 35 failed, 0 flaky, 0 skipped.** Pass rate: **90.14%**. One worker and the existing one retry produced 390 total attempts. Wall time: **71m 8.294s**; report durations sum to 70m 54.107s. All five planned project runs completed; regression remains failed.

| Project | Executed | Passed | Failed | Flaky | Skipped | Duration |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| chromium | 111 | 103 | 8 | 0 | 0 | 613.555s |
| firefox | 110 | 99 | 11 | 0 | 0 | 1259.004s |
| webkit | 110 | 100 | 10 | 0 | 0 | 2035.699s |
| mobile-chrome | 12 | 9 | 3 | 0 | 0 | 182.684s |
| mobile-safari | 12 | 9 | 3 | 0 | 0 | 163.165s |
| **Total** | **355** | **320** | **35** | **0** | **0** | **4254.107s** |

There are **11 open application findings**. Of the 35 failed instances, 27 reproduce known findings, five stop at Firefox keyboard prerequisites and three stop at WebKit natural-gameplay expiry/test timeouts. Those limitations remain unresolved; no application defects were fixed or assertions weakened.

Manual coverage: **149 cases — 127 Full, 12 Partial, 10 Defect-blocked, 0 Not automated**. PS-S07-TC-003 is now Partial following unsuccessful final WebKit verification; its earlier passing record is retained. No new workflow or confirmed application defect was added.

Read the [final execution report and scoped commands](docs/final-test-report.md), [consolidated defect report](docs/defect-report.md) and [traceability matrix](docs/test-traceability-matrix.md). Reviewed evidence: [summary](screenshots/final-regression/summary.png), [chromium](screenshots/final-regression/chromium-html-report.png), [firefox](screenshots/final-regression/firefox-html-report.png), [webkit](screenshots/final-regression/webkit-html-report.png), [mobile-chrome](screenshots/final-regression/mobile-chrome-html-report.png), [mobile-safari](screenshots/final-regression/mobile-safari-html-report.png). All 64 prior screenshots remain unchanged; six final images bring the published total to **70**. Raw artifacts are ignored under `.temp/final-regression/`.

## Objectives and architecture

Demonstrate reliable UI automation against the original QuestLab sandbox, trace 149 manual cases to executable checks, and retain visible defect assertions and reproducible evidence across desktop/mobile engines. Tests are organized by feature, using shared state/navigation helpers and scoped natural-gameplay, mobile and accessibility utilities. Playwright starts a dependency-free Node HTTP server; the unchanged HTML holds the application logic. TypeScript validates the test layer.

Capabilities include network interception and real-resource response mocking, gameplay/cart/coupon/inventory checks, integrated user journeys, cross-engine desktop verification, emulated touch/reflow, keyboard/ARIA/computed-name checks, selected text contrast and diagnostic artifacts. QuestLab has no real application backend. Remaining native WebKit swipe, human screen-reader/focus and actual browser zoom gaps prevent claims of full manual verification or WCAG compliance.

## Project structure

```text
app/                              Original QuestLab HTML included in Git
references/                       Original manual workbook included in Git
tests/
  smoke/smoke.spec.ts              Application loading and navigation
  functional/grid-arena.spec.ts    Game behavior, controls and statistics
  functional/power-shop.spec.ts    Catalog, cart, coupons and checkout
  functional/desktop-layout.spec.ts Desktop geometry and text readability
  functional/natural-purchases.spec.ts Natural gameplay and purchase integrations
  functional/natural-play.helpers.ts Pure move planning and actual keyboard play
  functional/real-time.helpers.ts Isolated real-clock observations
  network/network.spec.ts         Request interception and monitoring
  network/mocking.spec.ts          Real-resource response mocking
  regression/known-defects.spec.ts Stable-build defect reproductions
  mobile/touch-controls.spec.ts    Directional gestures, D-Pad and state guards
  mobile/responsive-layout.spec.ts Viewport, text geometry and BUG-05 regression
  mobile/mobile-workflows.spec.ts Touch checkout and section navigation
  mobile/mobile.helpers.ts        Mobile input and geometry utilities
  accessibility/keyboard.spec.ts  Keyboard traversal, focus and operation
  accessibility/semantics.spec.ts BUG-04/BUG-06 and scoped text contrast
  accessibility/zoom.spec.ts      Actual zoom probe and limited reflow
  accessibility/a11y.helpers.ts   Keyboard, browser AX and contrast utilities
  diagnostics/screenshots.spec.ts Full-page, element and checkpoint attachments
  diagnostics/video.spec.ts       Scoped successful purchase recording
  e2e/desktop-journeys.spec.ts     Four integrated desktop user journeys
  e2e/mobile-journey.spec.ts       Native mobile tap purchase/recovery
  e2e/journey.helpers.ts           Composed natural-play/state utilities
helpers/questlab.helpers.ts        Existing shared helpers
docs/                             Traceability, history and structural audit
screenshots/                      Reviewed historical evidence
scripts/                          Server and storage-aware tooling
.vscode/settings.json             Persistent workspace terminal environment
```

## Application and testing reference

The repository includes the unchanged original
[QuestLab application](app/questlab_qa_training_sandbox.html) and
[manual testing workbook](references/QuestLab_Manual_Testing_Power_Shop_Executed.xlsx).
No separate application or workbook download is required. The dependency-free
Node.js server serves the application at **http://127.0.0.1:3000/**.

The workbook is the authoritative manual reference; tests do not parse it at runtime.
Leaderboard, checkout and API-like telemetry run in client memory rather than an
HTTP backend. Original styling still uses external Tailwind and Google Fonts.
Credential-like strings and preset accounts in the sandbox are fictional training
fixtures. Both original files are published without changing their contents.

For a fresh clone, open PowerShell in your preferred parent folder on drive D:

```powershell
git clone https://github.com/yahyaabualasab1/QuestLab-Playwright-Automation.git
Set-Location QuestLab-Playwright-Automation
powershell -NoProfile -File .\scripts\install.ps1
npm run install:browsers
npm run storage:check
npm run typecheck
npm run test:smoke -- --project=chromium
```

The existing install script and Playwright wrapper keep dependencies, browser
binaries, caches, temporary files and artifacts inside the project. These are
setup instructions. Existing installations need no reinstall; final delivery reused installed dependencies and browsers.
Playwright starts/stops the local server. For
manual access use `npm start`, then stop it with Ctrl+C before testing:
`reuseExistingServer: false` deliberately reports port conflicts.

## Test execution

Run commands from the repository root. All tests use the existing storage-aware
wrapper. Category scripts select all five configured projects unless narrowed;
the desktop script selects Chromium, Firefox and WebKit.

| Purpose | Command |
| --- | --- |
| Smoke suite | `npm run test:smoke -- --project=chromium` |
| Functional suites | `npm run test:functional -- --project=chromium` |
| Network and mocking | `npm run test:network -- --project=chromium` |
| Mocking only | `npm run test:mocking -- --project=chromium` |
| Known-defect regression | `npm run test:regression -- --project=webkit` |
| Focused diagnostics | `npm test -- tests/diagnostics --project=chromium` |
| Mobile emulation suite | `npm test -- tests/mobile --project=mobile-chrome --project=mobile-safari` |
| Desktop E2E journeys | `npm test -- tests/e2e/desktop-journeys.spec.ts --project=chromium` |
| Mobile E2E journey | `npm test -- tests/e2e/mobile-journey.spec.ts --project=mobile-chrome --project=mobile-safari` |
| Accessibility suite | `npm test -- tests/accessibility --project=chromium` |
| Existing suites on desktop engines | `npm run test:desktop -- tests/smoke tests/functional tests/network tests/regression tests/diagnostics` |
| Historical functional/regression scope, current paths | `npm run test:desktop -- tests/functional tests/regression` |
| Complete applicable project matrix | Use the [scoped final regression commands](docs/final-test-report.md#browser-selection-and-execution); avoid unfiltered all-project execution. |
| Existing smoke tags, Chromium | `npm test -- --grep @smoke --project=chromium` |
| Headed functional execution | `npm run test:functional -- --project=chromium --headed` |
| Discovery only | `npm test -- --list` |
| TypeScript | `npm run typecheck` |
| Interactive UI | `npm run test:ui` |
| HTML report | `npm run report` |
| Trace viewer | `npm run trace -- test-results/<test-folder>/trace.zip` |

`test:setup` remains a compatibility alias for `test:smoke`. Existing start,
installation, browser verification/listing, storage, headed, report and trace
commands remain available. The smoke directory contains the original setup
workflow; five existing functional workflows retain `@smoke`, and six response
mocking workflows retain `@mock`.
Mobile workflows carry `@mobile` and require the two mobile project selections.
Accessibility workflows carry `@a11y`. Only PS-S12-TC-005 requires Chromium CDP; other accessibility workflows now have three-engine final execution. Use the scoped selection in the final report.
The broad `test:desktop` script also discovers mobile files unless explicit suite
paths are supplied; its implementation and global configuration are unchanged.

## Historical results and structural validation

The dated phase records below are preserved history. Statements about pending regression describe those phases; current delivery statistics appear above.

These executions occurred on **15 December 2026, before structural refactoring**.

| Historical scope | Actual results | Duration |
| --- | --- | --- |
| Initial setup, five projects | 5 passed; 0 failed/flaky/skipped | 56.2s |
| Independent headed setup, five projects | 5 passed; 0 failed/flaky/skipped | 1.9m |
| Network interception, Chromium headed | 4 passed; 0 failed/flaky/skipped | 34.4s |
| Response mocking, Chromium headed | 6 passed; 0 failed/flaky/skipped | 16.3s |
| Desktop functional and defect scope | 219 passed; 12 failed; 0 flaky/skipped | 32.4m |

The historical desktop execution contained 77 workflows per engine: Chromium,
Firefox and WebKit each recorded **73 passed and 4 failed**, with one retry for
each failed workflow. One Chromium retry also recorded a context teardown timeout
after its primary Undo assertion failed. Detailed limitations and per-engine
durations remain in the [execution history](docs/cross-browser-execution.md).

On **16 December 2026**, lightweight structural checks passed: TypeScript,
discovery, source/import comparison, documentation links, matrix semantics, and
protected/evidence hashes. Discovery remains **88 workflows and 440 project
instances**, with 88 each for Chromium, Firefox, WebKit, Mobile Chrome and Mobile
Safari. Parameterized loops expand 83 source declaration sites into 88 workflows.

**Full runtime regression of the refactored suite remains pending.** Discovery
and unchanged test bodies do not establish full runtime equivalence.
`test:desktop` discovers 264 instances across all suites; the historical
231-instance scope is only `tests/functional` plus `tests/regression`.
Discovery in mobile projects does not establish mobile functional coverage.

The **16 December 2026 diagnostics phase** added two focused Chromium workflows:
**2 passed in 12.2s**, with no failures, flaky or skipped tests. A separate run of
the existing BUG-03 reproduction recorded **1 failed in 8.7s**, with its initial
attempt and one retry both observing 450 Coins instead of 350; no flaky/skipped
tests. Automatic failure screenshots/videos and a retry trace were verified.
Three videos played to completion, and the trace was inspected with Playwright's
CLI and visual Trace Viewer. These focused runs do not complete full regression.
See [diagnostics results, commands and local artifact paths](docs/diagnostics.md).

The **16 December 2026 mobile phase** added ten workflows, bringing the project
to **100 unique workflows**. The final mobile suite ran 20 instances in 257.7s:
Pixel 5/Chromium and iPhone 12/WebKit each recorded **7 passed, 3 failed, zero
flaky/skipped**, with one retry for each failure. BUG-05 header clipping and tile
overflow reproduced in both; Chromium also showed overflow at 320px, and WebKit
showed a non-square board at 375px. Swipe handlers passed in both engines, with
native browser swipe input in Chromium and explicitly synthetic events in WebKit.
These are emulated devices. [Mobile methodology, coverage and evidence](docs/mobile-testing.md)
documents the focused runs and limitations; no broader regression was executed.
A separate BUG-05 screenshot follow-up reproduced clipping; one WebKit retry
also timed out waiting for checkout scroll stability, as documented locally.

The **17 December 2026 accessibility phase** added eleven workflows, bringing the
project to **111 unique workflows**. Chromium recorded **8 passed, 3 failed,
zero flaky/skipped in 61.113s**. The original BUG-04 and BUG-06 expectations failed;
a supplemental text-contrast workflow also failed. A separate contrast-only run
after waiting for finite CSS transitions remained failed in 10.593s. Browser
zoom signals did not establish 200%; the 640px fallback is reflow-only evidence.
No screen-reader session, other browser execution or WCAG compliance claim is
made. See [accessibility methodology and actual results](docs/accessibility-testing.md).

## Remaining coverage completion - 17 December 2026

Six new workflows implement the six remaining manual cases, bringing the project
to **117 unique workflows**. The focused corrected-clock run executed 17 new/affected
workflows in Chromium, Firefox and WebKit: **44 passed, 7 failed, 0 flaky,
0 skipped in 1295.459s**. A separate follow-up of the
seven affected keyboard workflows recorded **17 passed, 4 failed, 0 flaky,
0 skipped in 143.963s**. Each failure also failed on retry.
Natural UI gameplay reached the first 2048 milestone in each engine (934 moves,
score 20236), rewarded 100 Coins and funded a Boost purchase. Natural deadlock
life loss, Heart/mixed purchases, real 120-second expiry, desktop layouts and
wall-clock countdown/Chrono checks passed. Existing accessibility workflows were
reused for three-engine verification. Four Firefox keyboard workflows still failed
at Tab wrap; a local negative-control page reproduced the behavior without
QuestLab code. Assertions remain unchanged and the affected cases stay Partial.
The earlier WebKit QA-drawer setup failures remain in the first report. Keyboard
manual cases now use fresh source preconditions without unnecessary seed-drawer
setup; all assertions remain, and other helper callers retain seed 42 by default.
Latest-source traceability covers 18 unique workflows / 54 desktop combinations
(50 passed, four retained Firefox failures); this is not a combined execution.
No full regression was run.

The initial run exposed a context-wide mocked-clock assumption in the added
timer helper; separate real-time contexts resolved it without changing original
assertions or timing tolerance. Interrupted/setup-error logs remain local.
See [case-by-case review, exact focused commands, results and evidence](docs/remaining-coverage.md).

## E2E integration phase - 17 December 2026

Five new `@e2e` journeys bring the project to **122 unique workflows**. Chromium
recorded **3 passed, 1 failed, zero flaky/skipped in 112.677s**. The native-tap
mobile journey passed in both configured emulations: **2 passed, zero failed,
flaky/skipped in 41.433s**. The lifecycle journey retained BUG-02 on both attempts:
Play Again leaves zero Undo charges instead of one; score publication, ordering
and saved-row retention passed. No other test or long reward playthrough was rerun.

Journeys verify pending-cart continuity, natural reward-funded purchases, resumed
play and Undo, leaderboard/restart continuity, coupon failure recovery and mixed
power-up effects. QuestLab's wallet, inventory effects and score persistence use
local simulated logic; no real backend or reload persistence is claimed. The
lifecycle expiry uses original timer callbacks under virtual time; mobile uses
native D-Pad/UI taps, with no native swipe or physical-device claim. Manual
coverage and the 11 confirmed findings are unchanged. See
[E2E documentation, results and evidence](docs/e2e-testing.md). No full regression ran.

## Coverage and findings (pre-final phase history)

The following baseline and observations are preserved from the E2E phase. Current final coverage is **127 / 12 / 10 / 0**; see the delivery section and final report for the WebKit verification limitation.

The [traceability matrix](docs/test-traceability-matrix.md) preserves all **149
manual IDs**. Current calculated coverage is **128 Full, 11 Partial, 10
Defect-blocked, 0 Not automated**. All six previously unautomated cases are now
verified in all three desktop engines; eight Partial cases became Full.
Twenty-one cases remain short of Full verification, so this is not 100% manual
verification: six native WebKit swipe gaps, four Firefox keyboard verification
gaps (two also need broader visual focus assessment), one actual-browser-zoom
gap, and ten defect-blocked cases remain.
No screen-reader speech, native gesture, actual zoom or full WCAG claim is made.
The 11 previously confirmed findings remain unchanged; none was fixed or
downgraded, and no new application defect was confirmed in this focused scope.

Historical baselines remain documented: desktop 113 / 6 / 4 / 26, mobile
114 / 12 / 8 / 15, and accessibility 114 / 19 / 10 / 6. The original
77-workflow scope references 123 manual IDs. Controlled/virtual assertions and
their historical limitations are retained alongside the new natural/real-time
evidence; browser instances do not add manual cases.

| Finding | Preserved expected behavior and historical observation |
| --- | --- |
| BUG-01 | Recovery should restore a playable board; the board remained stuck with lives available. |
| BUG-02 | Play Again should restore one Undo charge; it retained zero. |
| BUG-03 | Repeating the same 2048 milestone through Undo should not pay again; balance became 450 instead of 350. |
| T3-NEW-01 | Rejected coupon markup should not insert HTML; a bold element appeared in its notification. |
| Workbook BUG-05 | At 320px, the QA header control extends to x=360.98 and is clipped in both mobile engines. |
| MOB-NEW-01 | Four-digit tile text exceeds cell boundaries at 320px in both engines; this confirms a source-note observation. |
| MOB-NEW-02 | WebKit's board wrapper measures 301×329 instead of square at 375px. |
| MOB-NEW-03 | Chromium's 320px client viewport has 362px layout/scroll width. |
| Workbook BUG-04 | Overlay buttons are reachable, but focus does not enter/stay inside overlays; dialog, announcement and board semantics are missing. |
| Workbook BUG-06 | Product controls expose generic Add/plus/minus names without product-specific names or named groups, including after reload. |
| A11Y-NEW-01 | Sampled Add hover text is 4.4669:1 and checkout text 3.7682:1, below the applicable 4.5:1 text-contrast threshold. |

The first three reproductions remain in `tests/regression/known-defects.spec.ts`.
The coupon finding stays in `tests/functional/power-shop.spec.ts`; no workflow was
split. Historical runs failed on their correct assertions; these expectations
are unchanged.
The workbook's separate accessibility/mobile defect mappings are preserved.

## Documentation and evidence

- [Final regression and project delivery](docs/final-test-report.md)
- [Consolidated confirmed defects](docs/defect-report.md)

- [Setup and original training history](docs/training-history.md)
- [Network interception history](docs/network-interception.md)
- [Response mocking history](docs/response-mocking.md)
- [Desktop functional/regression history](docs/cross-browser-execution.md)
- [Structural audit and migration report](docs/structural-refactoring.md)
- [Diagnostics: screenshots, videos and trace analysis](docs/diagnostics.md)
- [Mobile and responsive testing](docs/mobile-testing.md)
- [Accessibility testing and defect verification](docs/accessibility-testing.md)
- [Remaining manual coverage and Partial-case review](docs/remaining-coverage.md)
- [E2E user journeys](docs/e2e-testing.md)
- [Manual traceability](docs/test-traceability-matrix.md)
- Reviewed reports: [setup](screenshots/setup/html-report.png),
  [network](screenshots/network-interception/html-report.png),
  [mocking](screenshots/response-mocking/html-report.png) and
  [cross-browser](screenshots/cross-browser/html-report.png), and
  [mobile](screenshots/mobile/html-report.png), and
  [accessibility](screenshots/accessibility/html-report.png),
  [remaining coverage](screenshots/remaining-coverage/html-report.png), and
  [source-precondition keyboard follow-up](screenshots/remaining-coverage/keyboard-report.png),
  [desktop E2E](screenshots/e2e/desktop-html-report.png), and
  [mobile E2E](screenshots/e2e/mobile-html-report.png).

All 11 historical images are preserved byte-for-byte; nine reviewed diagnostics
PNGs were added under `screenshots/diagnostics/`. All 20 pre-mobile images remain
unchanged; ten reviewed mobile PNGs are under `screenshots/mobile/`. The 30
pre-accessibility images are unchanged; nine accessibility PNGs are under
`screenshots/accessibility/`. All 39 prior PNGs are preserved; 14 reviewed
remaining-coverage PNGs are under `screenshots/remaining-coverage/`. Original command blocks and
historical images may show old task paths; active links and current command
equivalents use the new structure. Detailed execution artifacts, including
`.temp/task3-final-run/`, remain local and ignored.

## Storage and planned work

Storage remains inside the existing project on drive D, with paths derived from
the repository root. Global npm/environment settings are unchanged. Open this
folder itself as the VS Code workspace and use a new integrated terminal for the
persistent `.vscode/settings.json` environment. The wrapper applies the same
storage configuration before Playwright loads outside VS Code.

| Content | Location |
| --- | --- |
| npm cache and logs | `.npm-cache/` |
| Temporary files, profiles and downloads | `.temp/` |
| Browser binaries and supporting components | `.playwright-browsers/` |
| Test artifacts and JSON results | `test-results/` |
| Generated HTML report | `playwright-report/` |
| Reviewed evidence | `screenshots/` |
| Future persistent profiles | `.browser-profiles/` |

The one-worker, one-retry, timeout, failure-only screenshot/video and first-retry
trace policies are unchanged. The original HTML and workbook are tracked;
dependencies, binaries, profiles,
caches, generated reports, videos, traces, logs and secrets stay excluded from
Git. Evidence allowlists permit only the reviewed images.

Planned work includes the 22 cases short of full verification, unresolved
findings, native WebKit/physical-device gestures, wider accessibility/browser
verification, human screen-reader testing, actual zoom, and resolution of final WebKit natural-play timing failures. Desktop E2E has now executed on all three engines, with the failures reported above.
The E2E directory now contains five integrated journeys.
Diagnostics added two workflows without increasing manual-case coverage or
introducing abstraction layers. Detailed new artifacts remain local under
`.temp/diagnostics/`; the historical `.temp/task3-final-run/` archive is unchanged.
Mobile artifacts are isolated under `.temp/mobile/`; earlier cross-browser and
diagnostics archives are unchanged. The mobile phase evidences eleven previously
unimplemented manual cases and supplements five already-full D-Pad cases.
Accessibility adds evidence for nine formerly unimplemented cases; seven remain
partial and two are defect-blocked. Separate raw runs are preserved under
`.temp/accessibility/`. Earlier tests, originals, configuration and archives are unchanged.

Remaining-coverage artifacts are isolated under `.temp/remaining-coverage/`. All
six formerly unimplemented cases now have three-engine evidence; residual native
gesture, human visual focus and actual-zoom limits remain explicit. The original
HTML/Excel, configuration, dependencies, storage and historical archives are unchanged.

E2E raw artifacts are isolated under `.temp/e2e/`; eleven reviewed images are
under `screenshots/e2e/`. All 53 earlier images, original HTML/Excel, existing
tests/helpers, configuration, dependencies, storage and historical archives are unchanged.
