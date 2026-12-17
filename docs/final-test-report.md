# QuestLab final test report

## Delivery result

**17 December 2026: execution complete; regression not green.** All **122 unique workflows** ran on their applicable projects: **355 initial instances, 320 passed, 35 failed, 0 flaky, 0 skipped**. Each failed instance received its configured one retry: **390 total attempts**, without another full-suite execution. Pass rate is **320 / 355 = 90.14%**; retries are not counted as additional instances or passes. No failures were marked expected or suppressed.

| Project | Executed | Passed | Failed | Flaky | Skipped | Duration |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| chromium | 111 | 103 | 8 | 0 | 0 | 613.555s |
| firefox | 110 | 99 | 11 | 0 | 0 | 1259.004s |
| webkit | 110 | 100 | 10 | 0 | 0 | 2035.699s |
| mobile-chrome | 12 | 9 | 3 | 0 | 0 | 182.684s |
| mobile-safari | 12 | 9 | 3 | 0 | 0 | 163.165s |
| **Total** | **355** | **320** | **35** | **0** | **0** | **4254.107s** |

Durations are each Playwright JSON report's elapsed time, including retries. Their sum is **4254.107s (70m 54.107s)**. Sequential orchestration wall time was **4268.294s (71m 8.294s)**, including process/server overhead, from **16:57:25.503 to 18:08:33.799 Asia/Jerusalem**. These are five separate reports, not one fabricated merged report.

## Review and validation

Reviewed the tracked repository, original application, all three workbook worksheets, existing tests/helpers, configuration, scripts, storage settings, documentation and all 149 matrix rows at source commit **086abb0fe28a8db29342f29eb963685cb601783d**. Workbook cases: **89 Grid Arena + 60 Power Shop**; six source bug reports. The original files remain tracked and unchanged.

The static review read 49 tracked text/configuration files, identifying 483 assertion expression sites and 113 test declaration sites expanding to 122 discovered workflows. These are review counts, not coverage percentages. No test.only, test.skip, test.fixme or test.fail calls were found. TypeScript validation (**npm run typecheck**) passed; all-suite discovery and each scoped project discovery passed before execution.

Feature folders, original manual IDs, descriptive names, test.step boundaries and reusable helpers remain intact. Tests check visible UI, geometry, telemetry and application state; grouped source IDs share workflows and are not separate automated tests. Some functional defect preconditions use source-permitted controlled boards; source-required purchase/reward workflows use natural keyboard gameplay. Real-clock contexts and explicit virtual-clock checks remain distinguishable. Existing tests, assertions, dependencies, configuration and global/storage settings were not changed.

## Browser selection and execution

Desktop Chromium received 111 workflows; Firefox and WebKit received 110 each. Only the product computed accessibility-tree workflow PS-S12-TC-005 requires Chromium CDP and was excluded from the other two before execution. Other accessibility checks ran on all desktop engines. Desktop suites include smoke, network, functional, known defects, diagnostics, accessibility and four desktop E2E journeys.

Each mobile project received smoke + ten mobile workflows + the native-tap E2E journey (12). Mobile-only tests were not sent to desktop projects, and desktop-only tests were not sent to mobile projects. The selected matrix contains 355 unique project/file/title keys and covers every discovered workflow at least once. All 355 produced attempted results; no missing, interrupted or top-level runner-error results were found.

Existing **one worker, one retry, 45-second default timeout**, scoped longer test timeouts, screenshots on failure, retained failure videos and first-retry traces were preserved. Successful diagnostic video capture remains scoped to its existing test. Every local server started/stopped through the unchanged webServer configuration. Execution was headless on the installed browsers; headed/physical-device verification is not inferred.

The recorded run used an ignored local Node orchestrator invoking the existing wrapper once per project, with report environment variables and CLI output overrides. Equivalent repeatable PowerShell commands are below; these document the run selection and were not executed a second time:

```powershell
npm run typecheck
npm test -- --list
$env:PLAYWRIGHT_HTML_OPEN = 'never'
$desktop = 'tests/smoke tests/network tests/functional tests/regression tests/diagnostics tests/accessibility tests/e2e/desktop-journeys.spec.ts' -split ' '
foreach ($project in @('chromium','firefox','webkit')) {
  $env:PLAYWRIGHT_HTML_OUTPUT_DIR = ".temp/final-regression/$project/html-report"
  $env:PLAYWRIGHT_JSON_OUTPUT_FILE = ".temp/final-regression/$project/results.json"
  $selection = @()
  if ($project -ne 'chromium') { $selection = @('--grep-invert','PS-S12-TC-005 - BUG-06') }
  npm test -- @desktop "--project=$project" @selection "--output=.temp/final-regression/$project/artifacts"
}
foreach ($project in @('mobile-chrome','mobile-safari')) {
  $env:PLAYWRIGHT_HTML_OUTPUT_DIR = ".temp/final-regression/$project/html-report"
  $env:PLAYWRIGHT_JSON_OUTPUT_FILE = ".temp/final-regression/$project/results.json"
  npm test -- tests/smoke tests/mobile tests/e2e/mobile-journey.spec.ts "--project=$project" "--output=.temp/final-regression/$project/artifacts"
}
```

## Failure analysis

**27 failed instances** contain assertions reproducing the **11 known application findings**; **five Firefox instances** fail at keyboard prerequisites; **three WebKit instances** fail natural-gameplay prerequisites. The categories are mutually exclusive by instance. A Firefox BUG-02 retry also timed out after its defect assertion, so that runtime issue is additional context rather than another instance. All 35 remained failed after retry.

The [consolidated defect report](defect-report.md) gives source expectations, severity, reproduction, affected browsers and historical application evidence. No additional application defect was confirmed. BUG-04 reached application assertions in Chromium/WebKit; Firefox stopped at keyboard setup. BUG-06 is evidenced only in Chromium. Contrast and the three original game regressions reproduce across desktop engines; mobile layout findings reproduce in their stated emulations.

### Unresolved runtime and browser limitations

Firefox Tab traversal still fails GA-S20-TC-001/002/004 and PS-S12-TC-004; BUG-04 also cannot reach Pause through its keyboard prerequisite. Historical independent browser controls reproduce the Tab-wrap symptom, so it is not counted as a new QuestLab bug. All corresponding assertions remain unchanged.

WebKit PS-S07-TC-003 failed on both attempts near the real 120-second expiry (381 and 227 recorded moves); the next move failed to increment. E2E-02 recorded 471 moves/timeLeft 0 on the initial attempt, then 130 moves/timeLeft 1 before the retry's next-move mismatch. These are unsuccessful natural milestone prerequisites. The timer's expected expiry cannot be classified as a new application defect. E2E-04 timed out on both attempts during natural life-loss setup (84 and 51 recorded moves), before checkout. No balances/scores were injected, timeout raised, assertions weakened or tests repeated to obtain passes. Host scheduling/browser throughput remains unisolated.

Firefox BUG-02 initially failed Undo 0 versus 1; the retry retained that assertion and also timed out during completion. The independent lifecycle E2E reproduction confirms BUG-02 in Firefox too.

### Failed instance ledger

| Project | Workflow | Classification |
| --- | --- | --- |
| chromium | [GA-S20-TC-005 - BUG-04 overlays must manage focus, expose dialogs and announce game state](../tests/accessibility/semantics.spec.ts) | BUG-04 |
| chromium | [PS-S12-TC-005 - BUG-06 computed action names or named groups must identify their product after reload](../tests/accessibility/semantics.spec.ts) | BUG-06 |
| chromium | [Accessibility contrast - selected active shop text meets size-appropriate WCAG contrast thresholds](../tests/accessibility/semantics.spec.ts) | A11Y-NEW-01 |
| chromium | [E2E-03 - Game Over score survives publication and Play Again restores a complete new-session inventory](../tests/e2e/desktop-journeys.spec.ts) | BUG-02 |
| chromium | [PS-S11-TC-003 - Long and markup coupon inputs are rejected without applying discounts](../tests/functional/power-shop.spec.ts) | T3-NEW-01 |
| chromium | [GA-S11-TC-003 - BUG-01 deadlock recovery must restore a playable board](../tests/regression/known-defects.spec.ts) | BUG-01 |
| chromium | [GA-S12-TC-004 - BUG-02 Play Again must restore the default Undo charge](../tests/regression/known-defects.spec.ts) | BUG-02 |
| chromium | [GA-S13-TC-004 - BUG-03 repeated milestone after Undo must not pay twice](../tests/regression/known-defects.spec.ts) | BUG-03 |
| firefox | [GA-S20-TC-001 - Grid Arena visible enabled controls are reachable in both Tab directions](../tests/accessibility/keyboard.spec.ts) | Firefox keyboard/Tab traversal limitation |
| firefox | [GA-S20-TC-002 - keyboard-focused game controls expose focus indicator styles](../tests/accessibility/keyboard.spec.ts) | Firefox keyboard/Tab traversal limitation |
| firefox | [GA-S20-TC-004 - Tab plus Enter or Space operates Pause, Resume and directional control](../tests/accessibility/keyboard.spec.ts) | Firefox keyboard/Tab traversal limitation |
| firefox | [PS-S12-TC-004 - forward and reverse shop traversal exposes focus indicators on every action type](../tests/accessibility/keyboard.spec.ts) | Firefox keyboard/Tab traversal limitation |
| firefox | [GA-S20-TC-005 - BUG-04 overlays must manage focus, expose dialogs and announce game state](../tests/accessibility/semantics.spec.ts) | Firefox keyboard/Tab traversal limitation |
| firefox | [Accessibility contrast - selected active shop text meets size-appropriate WCAG contrast thresholds](../tests/accessibility/semantics.spec.ts) | A11Y-NEW-01 |
| firefox | [E2E-03 - Game Over score survives publication and Play Again restores a complete new-session inventory](../tests/e2e/desktop-journeys.spec.ts) | BUG-02 |
| firefox | [PS-S11-TC-003 - Long and markup coupon inputs are rejected without applying discounts](../tests/functional/power-shop.spec.ts) | T3-NEW-01 |
| firefox | [GA-S11-TC-003 - BUG-01 deadlock recovery must restore a playable board](../tests/regression/known-defects.spec.ts) | BUG-01 |
| firefox | [GA-S12-TC-004 - BUG-02 Play Again must restore the default Undo charge](../tests/regression/known-defects.spec.ts) | BUG-02; retry timeout also recorded |
| firefox | [GA-S13-TC-004 - BUG-03 repeated milestone after Undo must not pay twice](../tests/regression/known-defects.spec.ts) | BUG-03 |
| webkit | [GA-S20-TC-005 - BUG-04 overlays must manage focus, expose dialogs and announce game state](../tests/accessibility/semantics.spec.ts) | BUG-04 |
| webkit | [Accessibility contrast - selected active shop text meets size-appropriate WCAG contrast thresholds](../tests/accessibility/semantics.spec.ts) | A11Y-NEW-01 |
| webkit | [E2E-02 - naturally earned reward funds two products and carries their effects into resumed play](../tests/e2e/desktop-journeys.spec.ts) | Natural milestone prerequisite failed near real 120-second game expiry; automation throughput limitation |
| webkit | [E2E-03 - Game Over score survives publication and Play Again restores a complete new-session inventory](../tests/e2e/desktop-journeys.spec.ts) | BUG-02 |
| webkit | [E2E-04 - reject an unaffordable basket, recover with coupons, then use mixed power-ups in the same game](../tests/e2e/desktop-journeys.spec.ts) | Test timeout; prerequisites/automation timing need investigation |
| webkit | [PS-S07-TC-003 - natural 2048 reward funds a shared-balance Boost purchase](../tests/functional/natural-purchases.spec.ts) | Natural milestone prerequisite failed near real 120-second game expiry; automation throughput limitation |
| webkit | [PS-S11-TC-003 - Long and markup coupon inputs are rejected without applying discounts](../tests/functional/power-shop.spec.ts) | T3-NEW-01 |
| webkit | [GA-S11-TC-003 - BUG-01 deadlock recovery must restore a playable board](../tests/regression/known-defects.spec.ts) | BUG-01 |
| webkit | [GA-S12-TC-004 - BUG-02 Play Again must restore the default Undo charge](../tests/regression/known-defects.spec.ts) | BUG-02 |
| webkit | [GA-S13-TC-004 - BUG-03 repeated milestone after Undo must not pay twice](../tests/regression/known-defects.spec.ts) | BUG-03 |
| mobile-chrome | [GA-S19-TC-002 GA-S19-TC-003 - tablet and phone widths keep the square board, controls and navigation usable](../tests/mobile/responsive-layout.spec.ts) | MOB-NEW-03 |
| mobile-chrome | [GA-S03-TC-004 GA-S19-TC-004 - large tile text remains inside its cell at supported responsive widths](../tests/mobile/responsive-layout.spec.ts) | MOB-NEW-01 |
| mobile-chrome | [PS-S12-TC-002 - BUG-05 shop content and header controls remain readable and operable at 768, 375 and 320px](../tests/mobile/responsive-layout.spec.ts) | BUG-05 |
| mobile-safari | [GA-S19-TC-002 GA-S19-TC-003 - tablet and phone widths keep the square board, controls and navigation usable](../tests/mobile/responsive-layout.spec.ts) | MOB-NEW-02 |
| mobile-safari | [GA-S03-TC-004 GA-S19-TC-004 - large tile text remains inside its cell at supported responsive widths](../tests/mobile/responsive-layout.spec.ts) | MOB-NEW-01 |
| mobile-safari | [PS-S12-TC-002 - BUG-05 shop content and header controls remain readable and operable at 768, 375 and 320px](../tests/mobile/responsive-layout.spec.ts) | BUG-05 |

## Manual coverage

The 149 original IDs remain: **127 Full (85.23%), 12 Partial (8.05%), 10 Defect-blocked (6.71%), 0 Not automated**. The baseline was 128 / 11 / 10 / 0. **PS-S07-TC-003 moves from Full to Partial**: Chromium/Firefox passed its natural reward-funded checkout, but final WebKit execution stopped before the reward/purchase. Its earlier three-engine passing evidence is preserved as history. This is an execution limitation, not a newly confirmed application bug or an unimplemented case.

Other classifications are retained: six native WebKit swipe gaps; four Firefox keyboard cases (two also require wider human visual focus judgment); actual-browser-zoom verification; ten defect-blocked manual cases. The added natural-reward verification gap is the twelfth Partial case. Passing zoom-probe workflows document unsupported zoom signals and fallback reflow, not successful 200% browser zoom. Supplemental contrast has no invented workbook ID. E2E failures do not automatically invalidate separate functional checks that reached and passed the original expected results.

The [matrix](test-traceability-matrix.md) appends final evidence without removing historical records. Total workflows remain **122**; no test was added or changed.

## Evidence and artifact preservation

Reviewed final HTML report screenshots: [chromium](../screenshots/final-regression/chromium-html-report.png), [firefox](../screenshots/final-regression/firefox-html-report.png), [webkit](../screenshots/final-regression/webkit-html-report.png), [mobile-chrome](../screenshots/final-regression/mobile-chrome-html-report.png), [mobile-safari](../screenshots/final-regression/mobile-safari-html-report.png). [Derived summary](../screenshots/final-regression/summary.png) is clearly labeled as a table calculated from the five JSON reports. Six new PNGs bring the published total from **64 to 70**. All 64 historical images and earlier raw archives are preserved. Report headers/counts were asserted in the installed browser; all six saved images were decoded and visually inspected.

Raw, ignored storage: **.temp/final-regression/**. Each project folder contains results.json, html-report/, artifacts/ and console.log. The root contains selected discovery/selection inventories, typecheck.log, execution.json, summary.json, evidence hashes and review/validation logs. Assertions, screenshots, retained videos and retry traces remain local. To inspect a final report use e.g. `npm run report -- .temp/final-regression/chromium/html-report`; to inspect a retry use `npm run trace -- <path-to-local-trace.zip>`. No raw report/video/trace/cache/profile is published.

Delivery validation matched all 355 result identities against the selected discovery inventory and checked retry indices. SHA-256 verification preserved 2272 protected files, including the originals, all existing tests/helpers/configuration, 64 historical PNGs and prior raw archives. All 149 manual IDs and their historical execution text remain; only the stated current classification changed. Relative documentation links and the six PNG hashes passed validation. Publication scanning found no secret patterns or personal directory paths in the 11 delivery files, and ignore checks retained raw-artifact/cache/profile/secret exclusions. These checks do not substitute for the failed runtime assertions.

## Scope limitations and conclusion

QuestLab is a client-memory training sandbox; checkout, scores, inventory and API-like telemetry are locally simulated. HTTP mocks cover actual document/font resources rather than a real application backend. Original Tailwind/Google Fonts remain external dependencies. Mobile projects emulate Pixel 5/Chromium and iPhone 12/WebKit, not physical devices or branded browser certification. Chromium swipe uses native browser touch input; WebKit swipe events are synthetic, while D-Pad/UI taps use browser-native input.

There was no human NVDA/JAWS/VoiceOver session, confirmed actual browser 200% zoom, complete WCAG assessment, real backend integration, cross-reload persistence guarantee or new dense-board visual-defect confirmation. Browser/host timing limitations remain open.

**Delivery documentation and the planned execution are complete, but release acceptance is not met:** 35 failed instances, 11 open application findings and the stated verification gaps remain. Follow-up should address application defects and separately investigate Firefox focus and WebKit gameplay throughput, then run affected scopes. No application fixes were authorized or applied during delivery.
