# Accessibility testing and defect verification

## Scope and references

Implemented on **17 December 2026**, baseline
`88bd569c8589e7a7740066f6ae7fa7a7583a7662`. Eleven workflows tagged `@a11y`
cover keyboard traversal/activation, focus indicators, computed accessible names,
page/board/overlay semantics, selected text contrast and measured zoom capability.
Only the new accessibility suite was executed, on configured desktop Chromium.
One worker, one retry, global configuration and project-local storage are unchanged.

The unchanged tracked [HTML application](../app/questlab_qa_training_sandbox.html)
and all three sheets of the [manual workbook](../references/QuestLab_Manual_Testing_Power_Shop_Executed.xlsx)
were reviewed alongside existing tests/helpers and the traceability matrix.
The workbook supplies the nine original case IDs and BUG-04/BUG-06 expectations.
Baseline discovery confirmed **100 existing workflows** in Chromium with zero
attempts. The baseline matrix was 149 cases: 114 Full, 12 Partial, 8 Defect-blocked
and 15 Not automated. Existing evidence, executions and originals are preserved.

## Workflows and manual traceability

| Workflow | Original case | Result in complete run |
| --- | --- | --- |
| Visible enabled Grid Arena controls: Tab and Shift+Tab reachability and source-order cycles | GA-S20-TC-001 | Passed |
| Keyboard focus-visible state and outline/shadow/border evidence | GA-S20-TC-002 | Passed; visual judgment remains |
| Meaningful game button names, D-Pad names, native main and named navigation landmark | GA-S20-TC-003 | Passed |
| Tab to Pause/Resume/D-Pad; activate with Enter/Space and assert state, score and moves | GA-S20-TC-004 | Passed |
| Keyboard-only Undo purchase: add, plus/minus, QUEST10 coupon, checkout, balance 220 | PS-S12-TC-003 | Passed |
| Forward/reverse shop focus styles across Add, quantity, coupon, Apply and checkout controls | PS-S12-TC-004 | Passed; visual judgment remains |
| Game Over Submit Score and Play Again are Tab-reachable | GA-S20-TC-005, simpler case subset | Passed |
| Paused/Game Over focus entry/containment, dialog role, board name/role and live semantics | GA-S20-TC-005, stronger BUG-04 contract | Failed on both attempts |
| Product-specific computed action names or named groups, icons and coupon labeling; repeat after reload | PS-S12-TC-005 / BUG-06 | Failed on both attempts |
| Selected active shop text contrast | Supplemental; no invented manual ID | Failed on both attempts |
| Measure real 200% zoom signals; explicitly limited 640px reflow fallback and mixed checkout | PS-S12-TC-008 | Probe/reflow passed; actual 200% zoom unavailable |

Sources: [keyboard.spec.ts](../tests/accessibility/keyboard.spec.ts),
[semantics.spec.ts](../tests/accessibility/semantics.spec.ts),
[zoom.spec.ts](../tests/accessibility/zoom.spec.ts) and
[a11y.helpers.ts](../tests/accessibility/a11y.helpers.ts).
The original shared helpers remain unchanged. An arranged merge board is used
only for the keyboard activation prerequisite; actual controls perform the action.
Original timer callbacks, driven by the existing virtual clock, reach Game Over.
That helper's fixed date is 15 December: telemetry timestamps in those images
reflect virtual time, not the actual execution date.

## Methodology

Keyboard traversal uses real `page.keyboard` Tab/Shift+Tab sequences; targets are
reached without programmatic `.focus()` or injected focus attributes. Visible,
enabled, nonnegative-tabindex controls form the expected inventory. Controls
with source IDs/test IDs use them; the original Open Bug Tracker button has
neither and receives a deterministic DOM-position audit key, without modifying it.
Traversal records all controls, their order and focus style; hidden/disabled
elements are excluded from the normal traversal inventory. BUG-04 separately
checks inappropriate background focus during overlays.

Focus-style checks inspect `:focus-visible`, outline width/style, shadow and
border changes against original styles. Selected focused-control screenshots
were visually reviewed. These proxies do not certify focus contrast, non-obscuring
behavior, appearance at every zoom/state, or every human-perceived indicator.

Accessible names/roles are verified with Playwright role/name assertions,
`ariaSnapshot()` and Chromium CDP `Accessibility.getFullAXTree`. Product controls
are mapped to actual browser accessibility nodes through backend DOM IDs;
computed names and named group ancestors are inspected. No application ARIA
attributes are injected. This is browser accessibility-tree testing, not a
human screen-reader session or proof of spoken announcements.

## Confirmed workbook defects

**BUG-04 / GA-S20-TC-005:** Bug Reports row 5 expects focus to enter and remain
inside overlays, dialog semantics, state announcements and an accessible board.
The Grid Arena case itself asks whether overlay actions remain reachable, and
the workbook explicitly notes that this simpler subset passes despite BUG-04.
Both are retained as distinct workflows rather than treating reachability as
proof of correct focus management.

Actual observations in the complete run and retry:

- Focus did not enter either overlay when it opened; both roles were absent.
- Only 1 of 12 recorded Tab stops stayed inside Paused, and 2 of 12 inside Game Over.
- Focus reached background controls, including the QuestBot Rules button in the
  reviewed Game Over capture.
- The board had no grid role or accessible name; score, lives and state elements
  lacked the checked live/status/alert announcement semantics.
- Submit Score and Play Again were nevertheless reachable by Tab.

The correct contract assertions remain real failures. No skip, `test.fail()`,
expected-failure annotation or seeded bug flag was used. Missing semantics are
measured; actual screen-reader speech was not tested.

**BUG-06 / PS-S12-TC-005:** Bug Reports row 7 requires product-specific action
names or named groups, with Heart and Undo in the cart and reproduction after
reload. All four catalog buttons computed to `+ Add`; the two cart rows' quantity
controls computed to `+` and `-`, with no product-specific named group ancestors.
All eight controls failed association assertions in both visits and both attempts.
Product icon names and the coupon's meaningful accessible label passed.
Generic visible text alone is not treated as conclusive: the browser's computed
accessibility tree supplies the association evidence. Workbook IDs BUG-04/BUG-06
are distinct from seeded flags `BUG_04`/`BUG_06`; all seeded flags were disabled.

## New scoped contrast finding: A11Y-NEW-01

The supplemental workflow uses computed foreground colors and composited solid
ancestor backgrounds with WCAG sRGB relative luminance. It applies 4.5:1 to normal
text, or 3:1 to text meeting the large-text size/weight criteria. Ratios are
compared without rounding. See [W3C Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).
The [W3C dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
also provides background for the workbook's focus/dialog expectations.

A targeted follow-up waits for finite CSS transitions to finish before sampling,
so an intermediate hover color cannot create a misleading contrast pass.

| Sample after transition stabilization | Computed ratio | Applicable threshold | Outcome |
| --- | --- | --- | --- |
| Undo product title | 19.5710235376:1 | 4.5:1 | Passed |
| Undo description | 7.6328812827:1 | 4.5:1 | Passed |
| Add button after Add action, hover endpoint `rgb(99,102,241)` | 4.4668942695:1 | 4.5:1 | Failed |
| Cart total | 11.7236410287:1 | 4.5:1 | Passed |
| Checkout, white text on `rgb(5,150,105)` | 3.7681843719:1 | 4.5:1 | Failed |

Both failing controls are active, 12px bold text, so they do not qualify for the
large-text or disabled-control exceptions. The identifier is an automation
finding, not a new manual-case ID. No application colors were changed. This is
five selected solid-background samples; gradients, images, all hover/focus
states, non-text contrast and the rest of WCAG were not comprehensively audited.

## Actual browser zoom limitation

At 1280×800, Control+0 and five Control+Equal presses left width **1280**, DPR **1**
and visual scale **1** unchanged. Actual 200% browser zoom was not established.
The test records this limitation and separately checks a 640px viewport reflow:
coupon/Apply/checkout remain reachable within horizontal bounds, and the four
products plus both coupons purchase for 210 Coins, leaving 40. Zoom reset and
viewport restoration are included. A resize is not browser zoom; PS-S12-TC-008
remains Partial and the screenshot is explicitly named reflow-only.

## Actual executions

All runs were headless Chromium, one worker, one retry, with independent artifact
destinations. Durations are report elapsed time including startup and retries.

| Execution | Total workflows | Passed | Failed | Flaky | Skipped | Attempts | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Initial accessibility run | 11 | 5 | 6 | 0 | 0 | 17 | 85.789650s |
| Corrected complete run, 17 December 2026 at 15:14:50 Asia/Jerusalem | 11 | 8 | 3 | 0 | 0 | 14 | 61.112839s (1.0m displayed) |
| Contrast-only transition-stable follow-up, 15:16:38 | 1 | 0 | 1 | 0 | 0 | 2 | 10.592693s |

The initial run's three extra failures were the audit helper's assumption that
every control had an ID/test ID. Including unidentified controls using a DOM
position key resolved that implementation issue; no controls were removed from
the audit. The complete corrected run retains the three real application
failures. The contrast-only follow-up retains that same workflow failure and
additionally confirms the hover endpoint issue. It is not an extra workflow in
the project count. All three commands exited 1, as their failing assertions require.
No top-level runner errors, timeout failures, flaky tests or skips were recorded.

## Coverage and preservation

The [matrix](test-traceability-matrix.md) updates only the nine formerly
unimplemented rows GA-S20-TC-001 through GA-S20-TC-005 and PS-S12-TC-003,
PS-S12-TC-004, PS-S12-TC-005, PS-S12-TC-008. All 149 original IDs, unrelated rows,
scenario/prior-coverage fields, defect relationships and historical execution
strings are preserved. Repeated tests/browsers are not additional manual cases.

| Classification | Before | Current |
| --- | --- | --- |
| Full | 114 | 114 |
| Partial | 12 | 19 |
| Defect-blocked | 8 | 10 |
| Not automated | 15 | 6 |
| Total | 149 | 149 |

The existing desktop Full definition requires all three engines. Therefore no
new case is marked Full from this Chromium-only phase. Seven cases are Partial;
two remain implemented and blocked by BUG-04/BUG-06. The simpler passing overlay
reachability subset does not hide BUG-04. Six unimplemented cases remain: two
desktop-layout cases and four long natural-gameplay/purchase cases. There remain
35 cases short of Full verification. Project workflows increased **100 → 111**.

Original HTML/Excel stay unchanged and tracked. Existing tests/helpers, project
configuration, dependencies, storage settings, all 30 prior published PNGs and
earlier execution archives/reports were hash-preserved. No installation,
application fix, E2E implementation or full regression was performed.

## Commands and local artifacts

Run from the repository root; use fresh destinations for future runs because
Playwright can replace an existing output directory. Environment overrides use
the existing reporters and wrapper; global configuration was not modified.

```powershell
npm run typecheck
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/accessibility/discovery.json'
npm test -- tests/accessibility --project=chromium --list --reporter=json

$env:PLAYWRIGHT_HTML_OUTPUT_DIR='.temp/accessibility/final/html-report'
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/accessibility/final/results.json'
npm test -- tests/accessibility --project=chromium --output=.temp/accessibility/final/artifacts

$env:PLAYWRIGHT_HTML_OUTPUT_DIR='.temp/accessibility/contrast-stable/html-report'
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='.temp/accessibility/contrast-stable/results.json'
npm test -- tests/accessibility/semantics.spec.ts --project=chromium --grep 'Accessibility contrast' --output=.temp/accessibility/contrast-stable/artifacts

node scripts/playwright.cjs show-report .temp/accessibility/final/html-report
node scripts/playwright.cjs show-report .temp/accessibility/contrast-stable/html-report
$trace = Get-ChildItem .temp/accessibility/final/artifacts -Recurse -Filter trace.zip | Select-Object -First 1
npm run trace -- $trace.FullName
```

`initial/`, `final/` and `contrast-stable/` below `.temp/accessibility/` preserve
separate raw HTML reports, results JSON, screenshots, failure videos and retry
traces. Focus-order/style audits, computed AX nodes, ARIA snapshots, contrast
samples and zoom metrics are attached to those reports. `summary.json`,
`coverage.json` and `evidence.json` record local analysis. Raw artifacts and
private analysis remain ignored on drive D. Trace Viewer was not visually
inspected for this phase; no such claim is made. Earlier cross-browser/mobile/
diagnostics archives and default report directories remain unchanged.

## Reviewed publication evidence

All nine PNGs were decoded and visually reviewed for relevance and publication
safety. Eight are exact copies of actual test attachments; the ninth is a capture
of the opened corrected-run HTML report. Sticky headers/notifications retain
their capture-time position. No image was edited or reconstructed.

- [Grid keyboard focus](../screenshots/accessibility/grid-keyboard-focus.png)
- [Shop keyboard focus](../screenshots/accessibility/shop-keyboard-focus.png)
- [Keyboard checkout, 220 Coins](../screenshots/accessibility/keyboard-checkout.png)
- [Tab-reachable Game Over actions](../screenshots/accessibility/gameover-reachable-actions.png)
- [BUG-04: focus outside Game Over](../screenshots/accessibility/BUG-04-gameover.png)
- [BUG-06: product controls](../screenshots/accessibility/BUG-06-product-controls.png)
- [Scoped text contrast](../screenshots/accessibility/shop-text-contrast.png)
- [Zoom probe fallback: reflow only](../screenshots/accessibility/zoom-probe-reflow-only.png)
- [Actual complete accessibility report](../screenshots/accessibility/html-report.png)

TypeScript, selected test discovery, preservation hashes, matrix calculations,
documentation links, publication review and changed-file whitespace checks pass.
No NVDA/JAWS/VoiceOver session, actual 200% zoom, Firefox/WebKit accessibility
execution or full WCAG conformance is claimed. Further human assistive-technology,
visual, browser/zoom and broader regression verification remains outstanding.
