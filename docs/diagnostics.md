# QuestLab diagnostics and debugging

## Scope and implementation

Implemented and executed on **16 December 2026**, from baseline
`61c133bdd9b37c30b1087538cd821862f3c74345`. This phase demonstrates diagnostic
capture and analysis on the original local QuestLab application. It adds two
workflows tagged `@diagnostics` and reuses one existing defect reproduction.

| Workflow | Implementation and observations |
| --- | --- |
| Grid Arena screenshot checkpoints | [screenshots.spec.ts](../tests/diagnostics/screenshots.spec.ts): menu full page, active-game full page and active-board element. UI starts a fresh deterministic game; two nonzero tiles are asserted. Three files are checked for PNG signature, IHDR and positive dimensions and attached through `testInfo.attach()`. |
| Successful purchase recording | [video.spec.ts](../tests/diagnostics/video.spec.ts): add one 40-Coin Undo product, capture the cart, checkout through the UI, verify 250 → 210 Coins, empty cart/zero totals and three Undo charges. Cart and purchase PNGs are attached. Video is enabled only in this file. |
| Existing BUG-03 failure diagnostics | Exact `GA-S13-TC-004` test in [known-defects.spec.ts](../tests/regression/known-defects.spec.ts). Its original correct expectation and controlled board prerequisite are unchanged. Both attempts failed for duplicate milestone payment. No new defect workflow or trace-specific spec was needed. |

Existing helpers, functional/network/smoke/regression tests, global configuration,
one worker, one retry and storage settings were unchanged by this phase. At that
time, the original HTML/Excel were local and ignored. They are now included
unchanged in the repository; see the [current setup](../README.md#application-and-testing-reference).
No dependencies or browser installations were changed.

The four existing findings were reviewed: BUG-01 unplayable deadlock recovery,
BUG-02 zero Undo after Play Again, BUG-03 repeated milestone payment and
T3-NEW-01 rejected coupon HTML insertion. Only BUG-03 was selected for execution.
No other defect or full regression suite was executed. Manual coverage remains
149 cases: 113 full, 6 partial, 4 defect-blocked and 26 unimplemented.

## Capture and retention behavior

`page.screenshot({ fullPage: true })` captures complete pages;
`getByTestId('game-grid').screenshot()` captures the board. Five manual checkpoint
PNGs are attached to the successful report. Full-page screenshots measure
1280×1266 (menu), 1280×1296 (active game), 1280×1138 (cart) and 1280×1104
(purchase). The element PNG is 420×420.

The original `screenshot: 'only-on-failure'` policy produced automatic 1280×720
failure PNGs on **both** BUG-03 attempts. The published defect image is a direct
copy of the initial automatic screenshot, not the explicit pre-assertion image.

The purchase spec uses scoped `video: { mode: 'on', size: { width: 1280,
height: 720 } }`. Its successful recording is retained and attached automatically.
The original global `video: 'retain-on-failure'` retains both failing recordings
at 800×450. Fixture teardown finalized the contexts/videos without a reported
cleanup error. All three WebMs loaded metadata, decoded frames, played to their
end and supported seeking in installed Chromium. Representative playback frames
were captured locally; a successful playback frame was visually reviewed.
This verifies media playback, not a frame-by-frame content or audio audit.

All **14 generated PNG files** in the two artifact directories (including five
attachment copies) decoded successfully in Chromium. Selected publication copies
match their source bytes. No screenshot was edited. The purchase full-page PNG
preserves the sticky header at its scrolled position; these are diagnostic
captures, not pixel-comparison baselines.

## Actual executions

Both runs used Chromium, headless mode and one worker. Times below are report
elapsed durations including startup; retry attempts are not extra test cases.

| Run | Total | Passed | Failed | Flaky | Skipped | Attempts | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- |
| New diagnostics, started 16:37:18 Asia/Jerusalem | 2 | 2 | 0 | 0 | 0 | 2 | 12.206695s (12.2s displayed) |
| Existing BUG-03, started 16:38:19 Asia/Jerusalem | 1 | 0 | 1 | 0 | 0 | 2 | 8.660825s (8.7s displayed) |

The diagnostics command exited 0. The defect command correctly exited 1.
TypeScript passed. Discovery verified two new diagnostics and exactly one
selected existing defect before their executions. Each successful scenario ran
once; the only test repetition was the configured retry of BUG-03.

An initial overly anchored full-title filter matched no tests and executed zero
attempts. Its empty report remains separately under `.temp/diagnostics/bug03/`.
The corrected unique title suffix was listed before the actual failure run.
Local media review also switched from canvas export (blocked by canvas origin
security) to browser playback/decoded-frame verification; application tests were
not rerun for this tooling adjustment.

## BUG-03 trace analysis

Prerequisite: stable build, seeded bug flags off, deterministic seed and the
existing controlled `[1024, 1024, 0, …]` board. Real UI/keyboard actions perform
Left → Undo → Left. The first merge reaches 2048 and the balance becomes 350.
The repeated merge pays another 100 Coins, producing **450 instead of 350**.
The immediate original assertion at `known-defects.spec.ts:34` fails on both
attempts. There is no skip, `test.fail()`, expected-failure annotation or
artificial assertion.

The original `trace: 'on-first-retry'` produced **one trace.zip on retry 1** and
none on the initial attempt. Standard ZIP CRC validation passed for all 44
entries. Event streams contain 44 DOM frame snapshots, 28 screencast frames,
action before/after records, six resource snapshots and the assertion error.

The installed Playwright trace-inspection skill guided CLI inspection using the
existing storage-aware wrapper. Extraction ran
from `.temp/diagnostics/inspection/`, keeping CLI state beneath its ignored
`.playwright-cli/` directory. `trace summary`, `actions`, `action`, `errors` and
`requests` outputs are retained there. The CLI summary reports 38 visible actions
(37 passed, one failed), six successful requests, zero console errors and zero
uncaught page errors. Its raw open summary counts 50 actions including additional
configuration records; these are trace actions, not test cases.

Useful actions: #25 first Left, #26 successful 350-Coin assertion, #27 Undo,
#28 second Left, #30 balance read returning 450, and #31 failed 350-Coin
expectation. Teardown includes context closure. All six network requests succeed;
the failure is the local game reward logic, not an HTTP/backend failure.

The actual **Playwright Trace Viewer was opened and visually inspected**, served
from the preserved HTML report with the retry ZIP. Its selected failure,
filmstrip and DOM snapshot show the 2048 tile, 450-Coin badge, exhausted Undo
and duplicate milestone notifications. [Reviewed viewer evidence](../screenshots/diagnostics/trace-viewer.png)
shows this state. Source review explains the behavior: milestone payment checks
whether the previous board lacked 2048, while Undo restores the board/score
without restoring balance or tracking the already-paid milestone. No fix was made.

## Reproduce within separate local artifact directories

Use fresh descriptive output directories for future runs. Existing runs below
are already complete; repeating a command can replace its destination artifacts.

```powershell
npm run typecheck

$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/diagnostics/discovery.json'
npm test -- tests/diagnostics --project=chromium --list --reporter=json
npm test -- tests/regression/known-defects.spec.ts --project=chromium --grep 'GA-S13-TC-004 - BUG-03 repeated milestone after Undo must not pay twice$' --list --reporter=json

$env:PLAYWRIGHT_HTML_OUTPUT_DIR='.temp/diagnostics/success/html-report'
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/diagnostics/success/results.json'
npm test -- tests/diagnostics --project=chromium --output=.temp/diagnostics/success/artifacts

$env:PLAYWRIGHT_HTML_OUTPUT_DIR='.temp/diagnostics/bug03-reproduction/html-report'
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/diagnostics/bug03-reproduction/results.json'
npm test -- tests/regression/known-defects.spec.ts --project=chromium --grep 'GA-S13-TC-004 - BUG-03 repeated milestone after Undo must not pay twice$' --output=.temp/diagnostics/bug03-reproduction/artifacts
```

Environment overrides select existing reporters' destinations; global config is
unchanged. Both executions are already isolated and need no copying between runs.
Default `playwright-report/` and `test-results/` and the historical
`.temp/task3-final-run/` archive remained byte-identical to their baseline.

Open local reports and the trace from the repository root:

```powershell
node scripts/playwright.cjs show-report .temp/diagnostics/success/html-report
node scripts/playwright.cjs show-report .temp/diagnostics/bug03-reproduction/html-report
$trace = Get-ChildItem .temp/diagnostics/bug03-reproduction/artifacts -Recurse -Filter trace.zip
npm run trace -- $trace.FullName
```

Use the report's video attachment controls to inspect recordings. Trace CLI
inspection can be repeated from an ignored project-local working directory via
`node ../../../scripts/playwright.cjs trace open <absolute-trace-path>` followed
by `trace summary`, `trace actions`, and `trace action 31`.

## Artifact locations and exact file sizes

All paths below are beneath **`.temp/diagnostics/`**, local and ignored.

| Relative location | Bytes | Verified content |
| --- | --- | --- |
| `success/artifacts/diagnostics-video-Diagnost-3f7ba-art-and-balance-checkpoints-chromium/video.webm` | 706,339 | Successful video, 2.36s, 1280×720 |
| `bug03-reproduction/artifacts/regression-known-defects-P-70875-ter-Undo-must-not-pay-twice-chromium/video.webm` | 192,325 | Initial failed video, 1.68s, 800×450 |
| `bug03-reproduction/artifacts/regression-known-defects-P-70875-ter-Undo-must-not-pay-twice-chromium-retry1/video.webm` | 276,579 | Retry failed video, 2.16s, 800×450 |
| `bug03-reproduction/artifacts/regression-known-defects-P-70875-ter-Undo-must-not-pay-twice-chromium-retry1/trace.zip` | 1,824,967 | Valid retry trace, about 3.155s captured |
| Initial BUG-03 artifact directory, `test-failed-1.png` | 125,000 | Automatic failure screenshot |
| Retry BUG-03 artifact directory, `test-failed-1.png` | 124,998 | Automatic retry failure screenshot |
| `success/html-report/index.html` | 527,996 | Successful HTML report entry point |
| `success/results.json` | 12,455 | Detailed successful run results |
| `bug03-reproduction/html-report/index.html` | 525,128 | Failure HTML report entry point |
| `bug03-reproduction/results.json` | 19,609 | Initial/retry results and failure messages |

Separate `success/html-report/`, `bug03-reproduction/html-report/` and each run's
`results.json` hold raw reports. `inspection/artifact-review.json` records media
dimensions, durations and byte sizes; `zip-validation.json` records archive
validation. Detailed trace exports and review screenshots also remain there.

## Reviewed publication evidence

Only these nine PNGs are allowed under `screenshots/diagnostics/`:

| Evidence | Bytes |
| --- | --- |
| [Grid menu full page](../screenshots/diagnostics/grid-menu-full-page.png) | 178,394 |
| [Grid active full page](../screenshots/diagnostics/grid-active-full-page.png) | 168,403 |
| [Grid board element](../screenshots/diagnostics/grid-active-element.png) | 6,946 |
| [Cart before checkout](../screenshots/diagnostics/shop-cart-before-checkout.png) | 195,493 |
| [Successful purchase](../screenshots/diagnostics/shop-purchase-success.png) | 186,752 |
| [Automatic BUG-03 failure](../screenshots/diagnostics/BUG-03-automatic-failure.png) | 125,000 |
| [Successful diagnostics HTML report](../screenshots/diagnostics/html-report.png) | 45,842 |
| [Genuine defect HTML report](../screenshots/diagnostics/defect-html-report.png) | 36,328 |
| [Actual Trace Viewer](../screenshots/diagnostics/trace-viewer.png) | 171,974 |

All were visually reviewed for relevance and publication safety. Raw ZIPs, HTML
reports, JSON results, videos, snapshots and private analysis stay excluded.
The original application and manual workbook are included unchanged in Git.

## Verification and limitations

Hash checks preserve all existing suites/helpers, application and workbook,
configuration, dependencies/lockfile, storage scripts/settings, historical docs,
matrix, eleven previous evidence PNGs and previous report/archive files. The
baseline covers 461 files; only root README, evidence ignore rules and the
diagnostics placeholder are permitted to differ. Documentation links and
`git diff --check` are checked before publication.

No new application bug was found; BUG-03 remains unresolved. Other findings and
manual coverage statistics remain unchanged. This is focused Chromium evidence,
not cross-browser regression, mobile/accessibility/E2E implementation, visual
regression or proof of every possible artifact/teardown failure mode. The existing
controlled board is a prerequisite, not a claim of reaching 2048 through full
natural gameplay. Full runtime regression remains pending.
