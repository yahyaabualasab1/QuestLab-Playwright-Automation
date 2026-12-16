# Mobile and responsive testing

## Scope and references

Implemented on **16 December 2026** from
`549c5e5c9aeab5a6ed8c2c2b02849a5321997257`. Objectives: verify directional touch
handling, state guards, native D-Pad taps, responsive geometry, usable shop
operations and a touch-driven checkout/navigation workflow on the original local
QuestLab application. Correct application failures remain failing assertions.

All three worksheets of the authoritative
[manual workbook](../references/QuestLab_Manual_Testing_Power_Shop_Executed.xlsx) were read without
saving it: Grid Arena, Power Shop and Bug Reports. Source coordinates, types,
steps and expected results were retained in ignored local analysis. At execution
time the original files were excluded; the unchanged [QuestLab HTML](../app/questlab_qa_training_sandbox.html)
and workbook are now included in the repository. Workbook BUG-05 maps to **PS-S12-TC-002**;
it is separate from seeded application `BUG_05`, which changes leaderboard sorting.
Seeded bugs were disabled throughout.

Baseline verification matched **90 workflows, 149 manual IDs, 113 Full, 6 Partial,
4 Defect-blocked, 26 Not automated, four confirmed automation findings and 20
published PNGs**. Baseline discovery listed 450 instances with zero attempts;
no earlier suite was executed. Ten new workflows bring the project to **100**.

## Devices and implementation

The existing projects and all global settings are unchanged. These are browser
device profiles on Windows, **not physical Android/iPhone tests**.

| Project | Profile / engine | Default CSS viewport | Screen profile | Device scale |
| --- | --- | --- | --- | --- |
| mobile-chrome | Pixel 5 / Chromium | 393×727 | 393×851 | 2.75 |
| mobile-safari | iPhone 12 / WebKit | 390×664 | 390×844 | 3 |

Both profiles enable `isMobile` and `hasTouch`. Responsive cases use 900px height
at widths 768, 375 and 320; tile geometry additionally samples 1280px. Changing
viewport width preserves the phone profile; 768px is a tablet-sized emulated
viewport, not a claim of a physical tablet or desktop-browser test.

| Workflows | Original manual IDs | Assertions and coverage |
| --- | --- | --- |
| Four independent directional swipes | GA-S17-TC-001, GA-S17-TC-002, GA-S17-TC-003, GA-S17-TC-004 | Up/down/left/right move arranged pairs into the expected cell, merge to 4, score 4, moves 1 and one replacement tile. Partial: native Chromium, synthetic WebKit. |
| Short and diagonal gestures | GA-S17-TC-005, GA-S17-TC-006 | A 10px gesture preserves board/moves; horizontal- and vertical-dominant diagonals resolve correctly. Partial for the same native-WebKit limitation. |
| D-Pad and state guards | GA-S16-TC-001 through GA-S16-TC-005 | Native taps in all four directions; swipe/D-Pad input preserves board, score and moves while paused and after timer-driven Game Over; resume accepts movement. Existing desktop Full classifications retained with supplementary mobile evidence. |
| Responsive Grid Arena | GA-S19-TC-002, GA-S19-TC-003 | Viewport/scroll widths, square board, 16 cells, statistic/control bounds, start/pause/resume and three-section navigation. Tablet substeps pass in both projects; mobile layout remains defect-blocked. |
| Tile readability geometry | GA-S03-TC-004, GA-S19-TC-004 | Original render function arranges values 2–8192; DOM text ranges must remain inside each cell at 1280/768/375/320. Both cases defect-blocked at 320px. |
| Responsive shop / BUG-05 | PS-S12-TC-002 | Fresh stable page at every width; four products, plus/minus, both coupons, 240 subtotal / 30 discount / 210 total, reachable checkout, and all header bounds. Defect-blocked at 320px. |
| Mobile integration | Supplemental workflow; no invented manual ID | Native taps start/pause, buy one 40-Coin Undo, verify 250→210 Coins and empty cart, return to three Undo charges, resume, then inspect four leaderboard rows and all five column headings. |

Implementation: [touch controls](../tests/mobile/touch-controls.spec.ts),
[responsive layout](../tests/mobile/responsive-layout.spec.ts),
[mobile workflow](../tests/mobile/mobile-workflows.spec.ts) and
[mobile helpers](../tests/mobile/mobile.helpers.ts). All ten tests carry `@mobile`.
Existing shared helpers are reused unchanged; no Page Objects or dependencies
were introduced. Controlled boards are prerequisites, not claims of reaching
those states through natural gameplay. The state-guard test uses the existing
virtual-clock helper and original timer callbacks to reach Game Over.

## Native and synthetic input methodology

Both engines use Playwright `locator.tap()` for native browser touch taps.
Chromium swipes use a page CDP session with `Input.dispatchTouchEvent` start,
five interpolated moves and end. WebKit exposes no public Playwright multi-point
swipe API, and this installation rejects `new Touch()` with `Illegal constructor`.
Its explicitly synthetic DOM start/end events provide the `changedTouches`
coordinates consumed by the original swipe handler. They do not call the game
engine directly or prove native Safari gesture behavior.

The wrapper is centered and the starting point is hit-tested before each swipe.
Every gesture asserts received start/end events and `isTrusted`: **true in
Chromium, false in WebKit**. JSON input-audit attachments record this distinction.
The 80px cardinal gestures exceed the application's 25px threshold; diagonal
tests use (70,40) and (40,70). Synthetic events exercise handler/state logic only;
the six swipe cases remain Partial despite passing assertions in both projects.

Leaderboard content uses the application's local horizontal scroller. The test
verifies headings, rows and reachable left/right column edges by setting
`scrollLeft`. That edge check is programmatic and does **not** claim native
horizontal-swipe coverage or a backend API test.

## Actual results

Final complete mobile execution began **17:02:25 Asia/Jerusalem** on 16 December
2026. One worker, one retry, headless; command exited **1** for real application
assertion failures. No skips or expected-failure annotations were added.

| Project | Total | Passed | Failed | Flaky | Skipped | Attempts | Elapsed project span |
| --- | --- | --- | --- | --- | --- | --- | --- |
| mobile-chrome | 10 | 7 | 3 | 0 | 0 | 13 | 124.017s |
| mobile-safari | 10 | 7 | 3 | 0 | 0 | 13 | 130.338s |
| Combined | 20 | 14 | 6 | 0 | 0 | 26 | 257.663s overall (4.3m displayed) |

Project spans run from first attempt start to last attempt end, including retries
and worker restarts, excluding overall startup. Attempt-time sums are 105.653s
and 123.607s respectively; they are not performance measurements.

An initial isolated run recorded 7 passed / 13 failed, 0 flaky/skipped in
236.252s. Six WebKit tests failed because of the unsupported constructor, and
one Chromium test's retry trace showed a gesture missing the board after a
D-Pad scroll. Those delivery issues were corrected with compatible synthetic
events and wrapper centering/hit testing, retaining the same assertions. The
final full mobile run above validates the corrected implementation. Earlier
suite/application/configuration code was not changed.

A later **BUG-05-only evidence follow-up** captures the 320px viewport before
cart notifications cover the header. It uses the same assertions and is stored
separately, outside the 20 unique project-instance totals. It recorded **2 failed,
0 passed/flaky/skipped in 115.407s**, four attempts. Both Chromium attempts and
the WebKit initial attempt reproduced the same QA-control bounds failure.
The WebKit retry reached the 320px header capture but later **timed out at the
unchanged 45-second limit while waiting for checkout scroll stability**. This
secondary automation/runtime limitation is retained, not counted as another
application defect or hidden by another rerun. The earlier complete run had no
timeout failures. An overly anchored tagged
title filter matched zero tests; the unique PS-S12-TC-002 filter was then listed
and verified to select exactly two instances before execution.

## Responsive results and findings

| Check | Actual observation |
| --- | --- |
| Grid Arena at 768px | Both complete substeps passed; board wrapper 448×448, controls reachable and three-section navigation usable. |
| Grid Arena at 375px | Chromium passed, wrapper 301×301. WebKit failed square geometry: 301×329 (28px difference); later 320px Grid substep was not reached in WebKit. |
| Grid Arena at 320px | Chromium client/visual viewport 320px, `innerWidth` and scroll width 362px; square wrapper 246×246. Its correct width assertion fails before later controls. This is overflow, not evidence of a changed zoom factor (visual scale was 1). |
| Shop at 768/375px | Both engines added four rows, changed quantity, applied both coupons and verified totals, button/header bounds and checkout reachability. |
| Shop at 320px: workbook BUG-05 | Operations and totals passed, but QA control right edge was **360.984375px**, beyond 320px (even allowing 1px rounding). Both initial attempts and retries fail the correct bounds assertion. |
| Tile text | Widths 1280/768/375 contain the tested values; at 320px, 1024/2048/4096/8192 exceed cell edges in both engines. Example: 1024 text x=107.25…155.25 versus cell x=108.5…154, 1.25px overflow per side. |
| Native checkout | Both default device profiles completed the 40-Coin purchase, empty-cart checks and subsequent game/leaderboard navigation. |

Automation finding IDs **MOB-NEW-01** (tile overflow), **MOB-NEW-02** (WebKit
non-square board) and **MOB-NEW-03** (Chromium 320px overflow) are not manual IDs.
Tile crowding was already mentioned in workbook actual-result notes; this phase
adds automated confirmation. The root-cause relationship between viewport/header
overflow observations has not been isolated, so distinct root causes are not
claimed. No application bug was fixed. The four prior confirmed findings and
workbook BUG-04/BUG-06 mappings remain preserved.

## Updated manual coverage

The [149-row matrix](test-traceability-matrix.md) changes only 16 evidenced rows:
eleven previously unimplemented cases and five existing D-Pad cases. Original
IDs, scenario/prior-coverage fields, unrelated rows and historical desktop
execution text are retained. Browser repetitions are not extra manual cases.

| Classification | Before | Current |
| --- | --- | --- |
| Full | 113 | 114 |
| Partial | 6 | 12 |
| Defect-blocked | 4 | 8 |
| Not automated | 26 | 15 |
| Total | 149 | 149 |

GA-S19-TC-002 is Full specifically for its passing 768px steps in both emulated
projects, even though its containing workflow fails at smaller widths. Six new
swipe cases are Partial; four new cases are implemented but defect-blocked.
There are **35 cases short of full verification**. Remaining unimplemented cases
include two desktop-layout-only cases, specialist accessibility/actual 200% zoom
and four long natural-gameplay/purchase cases. No accessibility or E2E phase was
implemented. Native WebKit gestures and physical-device checks remain outstanding.

## Commands, storage and evidence

Use the existing wrapper and mobile project flags. Reporter environment variables
redirect output without changing global configuration. Use fresh destination
names for future executions; rerunning into the same directory can replace it.

```powershell
npm run typecheck
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/mobile/discovery.json'
npm test -- tests/mobile --project=mobile-chrome --project=mobile-safari --list --reporter=json

$env:PLAYWRIGHT_HTML_OUTPUT_DIR='.temp/mobile/final/html-report'
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/mobile/final/results.json'
npm test -- tests/mobile --project=mobile-chrome --project=mobile-safari --output=.temp/mobile/final/artifacts

$env:PLAYWRIGHT_HTML_OUTPUT_DIR='.temp/mobile/header-captures/html-report'
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/mobile/header-captures/results.json'
npm test -- tests/mobile/responsive-layout.spec.ts --project=mobile-chrome --project=mobile-safari --grep PS-S12-TC-002 --output=.temp/mobile/header-captures/artifacts

node scripts/playwright.cjs show-report .temp/mobile/final/html-report
$trace = Get-ChildItem .temp/mobile/final/artifacts -Recurse -Filter trace.zip | Select-Object -First 1
npm run trace -- $trace.FullName
```

Discovery selected exactly **20 instances, ten per mobile project in three specs**.
The overall workflow count is baseline 90 plus ten new unique titles; no other
suite was executed. `initial/`, `final/` and `header-captures/` beneath
`.temp/mobile/` preserve their separate reports, JSON, videos and retry traces.
`summary.json`, `coverage.json`, `evidence.json`, input/geometry attachments and
private workbook analysis also remain local. The empty filter run is preserved
in `.temp/mobile/header-evidence/`. All raw outputs are ignored. Prior
`.temp/task3-final-run/`, `.temp/diagnostics/`, default reports and storage stay
unchanged on drive D.

Ten selected PNGs were decoded and visually reviewed. They are authentic,
unaltered captures; sticky headers and notifications retain their capture-time
positions. Full-page images can extend to document scroll width, so they are not
proof that all pixels fit the requested viewport. BUG-05 evidence uses explicit
320px viewport captures before cart notifications. The actual final 20-instance
HTML report was opened and captured.

- Gameplay: [Pixel 5](../screenshots/mobile/pixel5-gameplay.png), [iPhone 12](../screenshots/mobile/iphone12-gameplay.png).
- Checkout: [Pixel 5](../screenshots/mobile/pixel5-checkout.png), [iPhone 12](../screenshots/mobile/iphone12-checkout.png).
- BUG-05: [Chromium 320px](../screenshots/mobile/BUG-05-320px-chromium.png), [WebKit 320px](../screenshots/mobile/BUG-05-320px-webkit.png).
- Other responsive findings: [tile text at 320px](../screenshots/mobile/tile-readability-320px.png), [WebKit board at 375px](../screenshots/mobile/webkit-board-375px.png), [Chromium overflow at 320px](../screenshots/mobile/chromium-viewport-320px.png).
- [Final mobile HTML report](../screenshots/mobile/html-report.png).

## Verification and limitations

TypeScript passed after input corrections and the final capture addition.
Existing suites/helpers, original HTML/Excel, dependencies/lockfile, global
configuration, scripts/storage settings, all 20 historical evidence PNGs and
previous archives/reports are hash-preserved. Publication checks verify all 149
IDs, unchanged unrelated rows/history, evidence copies, ignored artifacts,
documentation links and `git diff --check`.

Device emulation does not test real hardware, OS/browser chrome, native WebKit
swipe generation, visual contrast/readability for humans, actual zoom,
screen-reader behavior or every supported resolution/orientation. WebKit 320px
Grid controls remain blocked by the earlier 375px geometry assertion; its shop
and tile tests still reached 320px independently. External Tailwind/Google Fonts
remain application dependencies. No broader regression or old mobile project
inventory was executed, and full project runtime regression remains pending.
The evidence follow-up's WebKit checkout-stability timeout remains an unresolved
intermittent automation/runtime limitation; it does not invalidate the initial
attempt's BUG-05 reproduction or the previously completed 20-instance run.
