# QuestLab QA Automation

A feature-based Playwright and TypeScript project for functional, network,
mocking, diagnostics and defect regression testing of the local QuestLab QA Training Sandbox.
Developed during **ITG QA Engineering, Week 12, Module 22: Playwright Automation
Advanced**. Historical training-task records are retained under `docs/`.

Stack: Node.js 24, Playwright Test 1.66.0 and TypeScript 5.9.3.

## Project structure

```text
app/                              Original HTML; local and ignored
references/                       Manual workbook; local and ignored
tests/
  smoke/smoke.spec.ts              Application loading and navigation
  functional/grid-arena.spec.ts    Game behavior, controls and statistics
  functional/power-shop.spec.ts    Catalog, cart, coupons and checkout
  network/network.spec.ts         Request interception and monitoring
  network/mocking.spec.ts          Real-resource response mocking
  regression/known-defects.spec.ts Stable-build defect reproductions
  mobile/                         Planned; placeholder only
  accessibility/                  Planned; placeholder only
  diagnostics/screenshots.spec.ts Full-page, element and checkpoint attachments
  diagnostics/video.spec.ts       Scoped successful purchase recording
  e2e/                            Planned; placeholder only
helpers/questlab.helpers.ts        Existing shared helpers
docs/                             Traceability, history and structural audit
screenshots/                      Reviewed historical evidence
scripts/                          Server and storage-aware tooling
.vscode/settings.json             Persistent workspace terminal environment
```

## Application and local references

Obtain an authorized original HTML copy from your instructor and place it at
`app/questlab_qa_training_sandbox.html`. It is excluded from Git because
redistribution permission has not been confirmed. The dependency-free Node.js
server serves it at **http://127.0.0.1:3000/**.

The authoritative manual workbook is
`references/QuestLab_Manual_Testing_Power_Shop_Executed.xlsx`. Keep it local;
`references/` is ignored. Tests do not parse this workbook at runtime.
Leaderboard, checkout and API-like telemetry run in client memory rather than an
HTTP backend. Original styling still uses external Tailwind and Google Fonts.

For a fresh clone, after placing the authorized HTML:

```powershell
powershell -NoProfile -File .\scripts\install.ps1
npm run install:browsers
npm run storage:check
npm run typecheck
```

Existing installations need no reinstall. No dependencies or browsers were
installed during refactoring. Playwright starts/stops the local server. For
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
| All suites on desktop engines | `npm run test:desktop` |
| Historical functional/regression scope, current paths | `npm run test:desktop -- tests/functional tests/regression` |
| All configured projects | `npm test` |
| Existing smoke tags | `npm test -- --grep @smoke` |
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

## Historical results and structural validation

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

## Coverage and findings

The [traceability matrix](docs/test-traceability-matrix.md) preserves all **149
manual IDs**: 113 full, 6 partial, 4 defect-blocked and 26 unimplemented cases.
These classifications and recorded results are historical and unchanged.
The original 77-workflow scope references 123 manual IDs; controlled-state and
virtual-clock limitations remain documented.

| Finding | Preserved expected behavior and historical observation |
| --- | --- |
| BUG-01 | Recovery should restore a playable board; the board remained stuck with lives available. |
| BUG-02 | Play Again should restore one Undo charge; it retained zero. |
| BUG-03 | Repeating the same 2048 milestone through Undo should not pay again; balance became 450 instead of 350. |
| T3-NEW-01 | Rejected coupon markup should not insert HTML; a bold element appeared in its notification. |

The first three reproductions remain in `tests/regression/known-defects.spec.ts`.
The coupon finding stays in `tests/functional/power-shop.spec.ts`; no workflow was
split. Historical runs failed on their correct assertions; these expectations
are unchanged.
The workbook's separate accessibility/mobile defect mappings are preserved.

## Documentation and evidence

- [Setup and original training history](docs/training-history.md)
- [Network interception history](docs/network-interception.md)
- [Response mocking history](docs/response-mocking.md)
- [Desktop functional/regression history](docs/cross-browser-execution.md)
- [Structural audit and migration report](docs/structural-refactoring.md)
- [Diagnostics: screenshots, videos and trace analysis](docs/diagnostics.md)
- [Manual traceability](docs/test-traceability-matrix.md)
- Reviewed reports: [setup](screenshots/setup/html-report.png),
  [network](screenshots/network-interception/html-report.png),
  [mocking](screenshots/response-mocking/html-report.png) and
  [cross-browser](screenshots/cross-browser/html-report.png).

All 11 historical images are preserved byte-for-byte; nine reviewed diagnostics
PNGs were added under `screenshots/diagnostics/`. Original command blocks and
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
trace policies are unchanged. References, dependencies, binaries, profiles,
caches, generated reports, videos, traces, logs and secrets stay excluded from
Git. Evidence allowlists permit only the reviewed images.

Planned work includes the 36 cases short of full verification, unresolved
findings, mobile/touch and responsive checks, accessibility and real zoom, and
E2E scenarios. Mobile, accessibility and E2E directories contain only placeholders.
Diagnostics added two workflows without increasing manual-case coverage or
introducing abstraction layers. Detailed new artifacts remain local under
`.temp/diagnostics/`; the historical `.temp/task3-final-run/` archive is unchanged.
