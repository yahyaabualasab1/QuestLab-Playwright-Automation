# Setup and training history

> Current repository setup: the unchanged [QuestLab HTML](../app/questlab_qa_training_sandbox.html) and [manual testing workbook](../references/QuestLab_Manual_Testing_Power_Shop_Executed.xlsx) are now included in Git. Follow the [current clone-and-run instructions](../README.md#application-and-testing-reference). Statements below about obtaining separate copies, exclusions or unpublished originals describe the earlier policy at the time of the recorded work; historical commands, results and evidence are preserved.


> Historical execution record: the results below were obtained on 15 December 2026, before the 16 December 2026 structural refactoring. Original task names and commands are retained as provenance. Markdown links and the implementation table point to current locations. No runtime tests were rerun for this refactor.

Current equivalent command (not executed during refactoring):

```powershell
npm run test:smoke
```


ITG QA Engineering, Week 12, Module 22: Playwright Automation Advanced.
Stack: Node.js 24, Playwright Test 1.66.0, TypeScript 5.9.3.

The application is the original `app/questlab_qa_training_sandbox.html`, served at
http://127.0.0.1:3000/. The former remote URL returned HTTP 404 and is no longer
used for tests. The original HTML is unchanged.

## Obtain the original application

The original QuestLab HTML is **not included in this repository** because
redistribution permission has not been confirmed. Obtain an authorized copy
from your instructor and place it at this path relative to the repository root:

```text
app/questlab_qa_training_sandbox.html
```

This file is ignored by Git and must remain local. The server and smoke tests
require it; they cannot run from a fresh clone until it is supplied.

For a fresh clone, open a PowerShell terminal in the repository root and run:

```powershell
powershell -NoProfile -File .\scripts\install.ps1
npm run install:browsers
npm run test:setup
```

Existing installations do not need to reinstall dependencies or browsers.

## Local application server

`scripts/serve.cjs` uses only Node.js built-in modules and serves the original
HTML bytes at `/` and `/questlab_qa_training_sandbox.html`. It listens only on
`127.0.0.1:3000` and does not expose repository files.

Playwright's `webServer` configuration automatically starts the server, waits
for HTTP readiness, and stops it after the run. `use.baseURL` points to this local
server. No manual server startup is needed for tests.

For manual application use:

```powershell
npm start
# Open http://127.0.0.1:3000/ and stop the server with Ctrl+C when finished.
```

Stop any manually started server before testing. `reuseExistingServer: false`
ensures that tests start their own server and report a port conflict rather than
silently reusing an unrelated process.

The original HTML references Tailwind CSS and Google Fonts online. Local serving
does not remove these external resources; internet access is still needed for the
original styling. The verified smoke run loaded the original application without
mocking or substituting these resources.

## Existing installation and storage

Dependencies and browsers are already installed; no reinstall is needed.
No dependency declarations, lockfile, browser installation, or existing storage
configuration were changed for the local server setup.

Open this folder as the VS Code workspace. Existing `.vscode/settings.json`
settings configure new integrated Windows terminals. The existing project
wrappers also load storage settings before Playwright starts outside VS Code.
The local server loads the same existing environment helper. Global npm settings
are unchanged.

All directories below are relative to the repository root. Keep your checkout
on a drive with sufficient free space; storage paths follow the project folder.

| Data | Directory |
| --- | --- |
| npm cache and logs | `.npm-cache/` |
| Temporary files, transient profiles and downloads | `.temp/` |
| Browser binaries, FFmpeg and Winldd | `.playwright-browsers/` |
| Test artifacts and JSON results | `test-results/` |
| HTML report | `playwright-report/` |
| Future manually saved screenshots | `screenshots/` |

Run `npm run storage:check` to print absolute paths. For future persistent
contexts, use `.browser-profiles/`; keep custom screenshots/downloads inside
the project. Existing Git ignore rules protect caches, browser binaries, profiles,
test artifacts, logs and environment secrets.

## Test commands and configuration

```powershell
npm run test:setup
npm test
npm test -- --project=firefox
npm run test:headed -- --project=chromium
npm run test:ui
npm run typecheck
npm run report
npm run trace -- test-results/<test-folder>/trace.zip
```

All existing test settings are preserved: one worker, one retry, a 45-second
test timeout, a 30-second navigation timeout and 10-second action/assertion
timeouts. Screenshots are saved only on failure, videos retained on failure,
and traces collected on the first retry. HTML reports open manually.
Each run replaces the previous test results.

| Project | Device preset | Engine |
| --- | --- | --- |
| `chromium` | Desktop Chrome | Chromium |
| `firefox` | Desktop Firefox | Firefox |
| `webkit` | Desktop Safari | WebKit |
| `mobile-chrome` | Pixel 5 | Chromium |
| `mobile-safari` | iPhone 12 | WebKit |

Mobile projects emulate device settings rather than using physical phones.

## Actual local verification - 15 December 2026

`npm run typecheck` passed. Both verified setup executions used one worker:

| Execution | Started (Asia/Jerusalem) | Duration | Passed | Failed | Flaky | Skipped |
| --- | --- | --- | --- | --- | --- | --- |
| Initial setup execution | 12:32:13 | 56.2 seconds | 5 | 0 | 0 | 0 |
| Independent headed execution | 12:42:07 | 1.9 minutes | 5 | 0 | 0 | 0 |

The independent execution's saved JSON records 115.1 seconds, displayed as
1.9 minutes in the HTML report. Its existing report and reviewed screenshot
were inspected for publication; no tests were rerun for the initial Git commit.

[View the reviewed setup HTML report screenshot](../screenshots/setup/html-report.png).

| Smoke project | Initial execution | Independent headed execution |
| --- | --- | --- |
| Chromium | Passed | Passed |
| Firefox | Passed | Passed |
| WebKit | Passed | Passed |
| Mobile Chrome (Pixel 5) | Passed | Passed |
| Mobile Safari (iPhone 12) | Passed | Passed |

Every project verified HTTP success and the QuestLab title, then clicked Grid
Arena, Power Shop and Leaderboard, checked that each selected panel was visible
and the other panels were hidden, and verified the Leaderboard table.

Additional verification:
- The server response exactly matched the original HTML bytes.
- The server returned 404 for a repository file outside the application.
- Port 3000 was free before the run and refused connections after completion,
  confirming automatic server startup and shutdown.
- SHA-256 checks confirmed unchanged HTML, lockfile, `.npmrc`, VS Code storage
  settings, environment helper and Playwright wrapper.
- Dependency declarations remained unchanged; no packages or browsers were installed.

Original HTML SHA-256:
`a36f03903cfa1ec7745322fb5cd1df77cfc9b2762b64e9095b661976a8e3e537`.

Local generated reports: `playwright-report/index.html` and
`test-results/results.json`. These remain ignored; only the explicitly reviewed
setup and reviewed Task 1-3 evidence screenshots are included in Git.
Successful first-attempt tests retain no screenshots, videos or retry traces,
as required by the existing configuration.

**Project status: Tasks 1-2 verified; Task 3 implemented and executed with four
confirmed application findings remaining open.**

Task 3 reviewed all three worksheets in the local, ignored
`references/QuestLab_Manual_Testing_Power_Shop_Executed.xlsx`: 149 manual cases
and six prior bug reports. The [traceability matrix](test-traceability-matrix.md)
records every original ID: 113 fully verified, six partial, four defect-blocked
and 26 unimplemented cases. Source reference files stay local and excluded from Git.

## Planned practical work

The setup smoke test and Tasks 1-3 are implemented. Tasks 4-7 and the Final Practical
remain placeholders:

| Folder | Planned work |
| --- | --- |
| [`tests/task1-network/`](network-interception.md) | Completed: Network Interception; 4 passed in 34.4 seconds, Chromium headed; 0 failed, flaky or skipped |
| [`tests/task2-mocking/`](response-mocking.md) | Completed: Request and Response Mocking; 6 passed in 16.3 seconds, Chromium headed; 0 failed, flaky or skipped |
| [`tests/task3-cross-browser/`](cross-browser-execution.md) | Executed: 77 workflows per desktop engine; 219 passed / 12 failed overall in 32.4m; zero flaky/skipped; three existing defects and one new finding reproduced in all three engines |
| `tests/task4-screenshots/` | Screenshots |
| `tests/task5-video/` | Video recording |
| `tests/task6-trace/` | Trace inspection |
| `tests/task7-mobile/` | Mobile emulation |
| `tests/final-practical/` | Final practical |

To run the completed Task 1 tests:

```powershell
# Run from the repository root with the original HTML in app/.
npm test -- tests/task1-network --project=chromium --headed
npm run report
```

To run the completed Task 2 tests:

```powershell
npm run typecheck
npm test -- tests/task2-mocking --project=chromium --headed
npm run report
```

Task 2 mocks real document/font responses because QuestLab simulates API
operations internally. See the [Task 2 documentation](response-mocking.md)
for all six scenarios, verified results, limitations and the
[reviewed report screenshot](../screenshots/response-mocking/html-report.png).

To run Task 3 in all three desktop engines:

```powershell
npm run typecheck
npm test -- tests/task3-cross-browser --project=chromium --project=firefox --project=webkit
npm run report
```

See the [Task 3 documentation](cross-browser-execution.md) for original
manual IDs, controlled setup limitations, actual per-engine results, the secondary
teardown timeout and [reviewed evidence](../screenshots/cross-browser/html-report.png).
The suite keeps correct expectations and exits nonzero while the reported
application defects remain.

Local setup changes: added `scripts/serve.cjs`; updated `playwright.config.ts`,
`tests/setup/smoke.spec.ts`, the `start` script in `package.json`, and this README.
Task 1 was manually implemented and verified; its objectives, techniques,
results and limitations are documented in the [Task 1 README](network-interception.md).
Task 2 response mocking and Task 3 desktop automation are implemented. Tasks 4-7 and the Final
Practical remain unimplemented. Publications include only
reviewed source, documentation and explicitly approved evidence screenshots.
The original application, dependencies, browser binaries, generated
reports, traces, logs, profiles, caches and secrets are excluded. No previous
training repositories were modified.
