# Network interception (historical Task 1)

> Current repository setup: the unchanged [QuestLab HTML](../app/questlab_qa_training_sandbox.html) and [manual testing workbook](../references/QuestLab_Manual_Testing_Power_Shop_Executed.xlsx) are now included in Git. Follow the [current clone-and-run instructions](../README.md#application-and-testing-reference). Statements below about obtaining separate copies, exclusions or unpublished originals describe the earlier policy at the time of the recorded work; historical commands, results and evidence are preserved.


> Historical execution record: the results below were obtained on 15 December 2026, before the 16 December 2026 structural refactoring. Original task names and commands are retained as provenance. Markdown links and the implementation table point to current locations. No runtime tests were rerun for this refactor.

Current equivalent command (not executed during refactoring):

```powershell
npm test -- tests/network/network.spec.ts --project=chromium --headed
```


Completed on the local QuestLab application at `http://127.0.0.1:3000/` using
Playwright and TypeScript. The objective is to intercept, observe, block and
modify browser requests while checking that the application remains accessible.

## Test cases and techniques

| Case | Objective | Technique and verification |
| --- | --- | --- |
| TC01 | Intercept the application request | `page.route()` and `route.continue()`; verify interception, HTTP 200, title and Grid Arena navigation. |
| TC02 | Monitor requests and responses | `page.on('request')` and `page.on('response')`; collect URLs/status codes and verify the application request and an HTTP 200 response. |
| TC03 | Block external fonts | Abort `https://fonts.googleapis.com/**` with `route.abort()`; verify blocked URLs appear in `requestfailed` and Grid Arena, Power Shop and Leaderboard remain accessible. |
| TC04 | Modify request headers | Preserve existing headers and add `x-qa-test: questlab-network-test` through `route.continue({ headers })`; verify the header using `response.request().allHeaders()`. |

## Execution and actual results

Run from the repository root with the authorized original HTML placed at
`app/questlab_qa_training_sandbox.html`. Playwright manages the local server.

```powershell
npm test -- tests/task1-network --project=chromium --headed
```

The manually executed, verified run completed on 15 December 2026 in **34.4
seconds**, using **Chromium in headed mode**:

| Total | Passed | Failed | Flaky | Skipped |
| --- | --- | --- | --- | --- |
| 4 | 4 | 0 | 0 | 0 |

The existing test source, saved JSON results and screenshot were reviewed for
publication. Tests were not rerun or modified during documentation and publishing.

## Observed network findings

- Monitoring recorded 6 requests and 6 responses: 5 HTTP 200 responses and
  1 HTTP 302 redirect. Tailwind CSS redirected to version 3.4.17.
- One Google Fonts CSS request was intentionally blocked and reported as a failed
  request. This is expected interception behavior, not a failed test.
- QuestLab navigation remained functional after blocking the Google Fonts CSS.
- The custom `x-qa-test` header was modified and verified through Playwright.

## Limitations

These results cover Chromium headed execution only. Request counts, redirects
and external asset versions are observations from this run, not fixed assertions;
external services may change. TC03 blocks Google Fonts CSS, not all external
resources, and checks section navigation rather than complete game/shop behavior.
TC04 verifies the outgoing request header as exposed by Playwright; server-side
header processing was not tested. The original application remains local and is
not redistributed.

## Evidence

[Reviewed Task 1 HTML report screenshot](../screenshots/network-interception/html-report.png)

Generated HTML reports, JSON results, traces, logs and caches remain ignored.
