# Response mocking (historical Task 2)

> Current repository setup: the unchanged [QuestLab HTML](../app/questlab_qa_training_sandbox.html) and [manual testing workbook](../references/QuestLab_Manual_Testing_Power_Shop_Executed.xlsx) are now included in Git. Follow the [current clone-and-run instructions](../README.md#application-and-testing-reference). Statements below about obtaining separate copies, exclusions or unpublished originals describe the earlier policy at the time of the recorded work; historical commands, results and evidence are preserved.


> Historical execution record: the results below were obtained on 15 December 2026, before the 16 December 2026 structural refactoring. Original task names and commands are retained as provenance. Markdown links and the implementation table point to current locations. No runtime tests were rerun for this refactor.

Current equivalent command (not executed during refactoring):

```powershell
npm test -- tests/network/mocking.spec.ts --project=chromium --headed
```


## Objectives and application analysis

Exercise real QuestLab resource responses with `route.fulfill()` and
`route.fetch()`, simulate HTTP 404/500 responses, and verify application behavior
and recovery. All six independent tests inherit the `@mock` tag and use fresh
Playwright page/context fixtures, stable `data-testid` locators and test steps.

Source analysis of the original local HTML and the existing server found:

| Resource/operation | Actual implementation |
| --- | --- |
| Application document | Real HTTP GET to `http://127.0.0.1:3000/`; the server also serves `/questlab_qa_training_sandbox.html`. |
| Tailwind CSS | External script from `cdn.tailwindcss.com`; still loaded normally in these tests. |
| Google Fonts | External CSS from `fonts.googleapis.com`, referencing font files on `fonts.gstatic.com`. |
| Grid Arena and Power Shop | Client-side state and DOM rendering; checkout mutates coins, cart and power-ups in memory. |
| Leaderboard | Seed records embedded in the HTML, sorted/rendered in memory. The raw API panel displays locally generated JSON. |
| API-like telemetry | `GET /api/v1/leaderboard`, score POST status messages and the seeded high-score 500 behavior are labels/log entries, not real HTTP API calls. |

The HTML contains no `fetch()` or `XMLHttpRequest` calls. No synthetic API
endpoints were introduced and no test claims backend API coverage.

## Scenarios, techniques and results

| Case | Mock and expected behavior | Actual result |
| --- | --- | --- |
| TC01 | Fulfill the real Google Fonts CSS request with HTTP 200 and a monospace rule; verify response body, computed style and all three navigation panels. | Passed; supplied CSS applied and navigation worked. |
| TC02 | Fetch the original HTML with `route.fetch()`, verify the expected seed occurs once, patch one leaderboard player/score with `route.fulfill({ response, body })`; check table and simulated JSON, then remove the route and reload. | Passed; mocked player ranked first with 9001 points; reload restored Sarah_SDET with 1480 points. |
| TC03 | Return HTTP 404 for the real font stylesheet; verify the status, start/pause Grid Arena, check 16 cells/two occupied cells and all three navigation panels. | Passed; game controls and navigation worked despite the font error. |
| TC04 | Return HTTP 500 for the real font stylesheet; buy an undo power-up and verify coins, cart and game benefit. | Passed; 250 coins became 210, cart emptied and undo charges increased from 1 to 3; navigation worked. |
| TC05 | Return an explicitly mocked HTTP 404 document at the real application URL; verify error content and absent application UI, remove the route and reload. | Passed; real HTTP 200 application, navigation, four leaderboard rows and four shop items recovered. |
| TC06 | Repeat document failure/recovery independently with HTTP 500. | Passed; real HTTP 200 application and all checked sections recovered. |

## Execution

From the repository root, with an authorized original HTML copy placed at
`app/questlab_qa_training_sandbox.html`:

```powershell
npm run typecheck
npm test -- tests/task2-mocking --project=chromium --headed
```

Optional tag filter: append `--grep @mock` to the test command.
Playwright starts/stops the existing local server automatically. Existing storage,
one-worker, screenshot, video and trace settings are unchanged.

Actual execution on **15 December 2026 at 14:35:55 (Asia/Jerusalem)**:

| Total | Passed | Failed | Flaky | Skipped | Duration | Browser/mode |
| --- | --- | --- | --- | --- | --- | --- |
| 6 | 6 | 0 | 0 | 0 | 16.3 seconds | Chromium, headed |

TypeScript validation passed. Every test passed on its first attempt. The JSON
report records 16,275.539 ms. No test implementation fixes or assertion reductions
were required after execution.

## Defects and limitations

- No new application defects were detected in these scenarios. The application's
  intentionally seeded bugs were not exhaustively exercised.
- HTTP errors here affect real font/document requests; they do not simulate a
  backend leaderboard or checkout failure. Those operations have no HTTP backend.
- TC02 changes only the intercepted response in memory. It does not edit the HTML
  file, patch a JSON API or persist records. Reload deliberately resets its seed.
- TC05/TC06 error markup is supplied by the test, not an application-designed
  error screen. Recovery is explicitly initiated by removing the route and
  reloading; automatic retries or application error handling are not claimed.
- HTTP 404/500 responses are HTTP errors, distinct from transport-level aborts.
  Expected resource-error messages from the browser are not failed test cases.
- Google Fonts CSS is mocked; actual font binaries/service correctness are not
  tested. Tailwind and unmocked resources still depend on external availability.
- Verification covers Chromium headed execution only. Other browsers/devices,
  offline behavior, every seeded bug and full end-to-end business flows are outside
  this task's scope.

## Evidence and publication

[Reviewed HTML report screenshot](../screenshots/response-mocking/html-report.png)

The generated HTML report was opened locally, checked for all six test cases and
the exact pass/fail/flaky/skipped counts, captured and visually inspected. Local
reports remain at `playwright-report/index.html` and `test-results/results.json`;
only the reviewed screenshot is published. Successful first attempts retain no
failure screenshots/videos or retry traces under the existing configuration.

The original HTML, setup/Task 1 tests, configuration, dependencies and storage
settings are unchanged. The original application remains ignored and unpublished.
