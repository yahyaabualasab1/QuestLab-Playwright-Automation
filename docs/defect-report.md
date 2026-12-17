# QuestLab consolidated defect report

Final review: **17 December 2026**. **11 confirmed application findings remain Open**; the original application is unchanged. The six BUG-01–BUG-06 IDs, severity and priority come from the workbook's **Bug Reports** worksheet. Inline references in other worksheets sometimes differ; the report-sheet mappings are authoritative. These IDs are separate from the application's seeded BUG_01-style exercise flags, which remained disabled.

Five additional automation findings retain their existing IDs. Their Medium severities below are proposed delivery assessments, not workbook values. Browser scope means observed reproduction, not an assertion that other browsers are unaffected. The [final execution report](final-test-report.md) separates application findings from browser/automation limitations.

## Finding index

| Finding | Severity | Final confirming projects | Status |
| --- | --- | --- | --- |
| BUG-01 | High | chromium, firefox, webkit | Open |
| BUG-02 | Medium | chromium, firefox, webkit | Open |
| BUG-03 | High | chromium, firefox, webkit | Open |
| BUG-04 | Medium | chromium, webkit | Open |
| BUG-05 | Low | mobile-chrome, mobile-safari | Open |
| BUG-06 | Medium | chromium | Open |
| T3-NEW-01 | Medium (proposed) | chromium, firefox, webkit | Open |
| MOB-NEW-01 | Medium (proposed) | mobile-chrome, mobile-safari | Open |
| MOB-NEW-02 | Medium (proposed) | mobile-safari | Open |
| MOB-NEW-03 | Medium (proposed) | mobile-chrome | Open |
| A11Y-NEW-01 | Medium (proposed) | chromium, firefox, webkit | Open |

## BUG-01 — Deadlock recovery leaves the board stuck (soft-lock)

Severity: **High**; priority: **High** (workbook). Status: **Open**. Related manual ID: **GA-S11-TC-003**.

Preconditions: Game is PLAYING with Lives = 3. The board is full of tiles >= 8 with no equal neighbours except for one empty cell, so that the next move produces a deadlock.
Setup via browser console (DevTools > Console):
appState.game.grid=[8,16,32,0,16,32,64,128,32,64,128,256,64,128,256,512]; renderGameBoard();

Reproduction:

1. Start a new game.
2. Run the console setup line above.
3. Press Right arrow (or the D-Pad Right button).
4. Observe the "Grid Deadlocked! -1 Life ... Board reshuffled!" toast and the board.
5. Press each arrow key and observe Lives, Moves and the board.

Expected: Lives drops by 1 and a playable board is restored (at least one valid move is available), or the game ends when no recovery is possible.

Actual: Lives drops from 3 to 2 and the toast says the board was reshuffled, but the board is still full with no valid moves (only tiles <= 4 are cleared and the single removed tile is respawned in the same cell). All four arrows do nothing, Lives never drops again, state stays PLAYING and the player is stuck until the timer expires.

Final confirming projects: **chromium, firefox, webkit**. Related automation: [regression/known-defects.spec.ts](../tests/regression/known-defects.spec.ts).

Historical application evidence: [BUG-01 screenshot](../screenshots/cross-browser/BUG-01-deadlock.png). Final report evidence: [chromium](../screenshots/final-regression/chromium-html-report.png), [firefox](../screenshots/final-regression/firefox-html-report.png), [webkit](../screenshots/final-regression/webkit-html-report.png). Raw assertion details are in the confirming project's local results JSON and retry trace.

## BUG-02 — New Game / Play Again does not reset Undo charges

Severity: **Medium**; priority: **Medium** (workbook). Status: **Open**. Related manual ID: **GA-S12-TC-004**.

Preconditions: Game is PLAYING and Undo count is 1.

Reproduction:

1. Start a new game.
2. Make a valid move.
3. Click Undo (count 1 -> 0).
4. Click New Game (or let the game end and click Play Again).
5. Check the Undo count in the toolbar.

Expected: Undo count is reset to the default value of 1 together with Score, Moves, Lives and Time Left.

Actual: Undo count stays at 0 in the new game (purchased Undo charges also carry over).

Final confirming projects: **chromium, firefox, webkit**. Related automation: [regression/known-defects.spec.ts](../tests/regression/known-defects.spec.ts) and [E2E-03](../tests/e2e/desktop-journeys.spec.ts).

Historical application evidence: [BUG-02 screenshot](../screenshots/e2e/BUG-02-restarted-inventory.png). Final report evidence: [chromium](../screenshots/final-regression/chromium-html-report.png), [firefox](../screenshots/final-regression/firefox-html-report.png), [webkit](../screenshots/final-regression/webkit-html-report.png). Raw assertion details are in the confirming project's local results JSON and retry trace.

The Firefox focused reproduction asserted Undo 0 on the initial attempt and retry; the retry also timed out during completion/artifact handling. E2E-03 independently failed the same default-inventory expectation in all three desktop engines.

## BUG-03 — 2048 milestone bonus can be farmed with Undo

Severity: **High**; priority: **Medium** (workbook). Status: **Open**. Related manual ID: **GA-S13-TC-004**.

Preconditions: Game is PLAYING with at least one Undo charge. Coins = 250.
Setup via console: appState.game.grid=[1024,1024,0,0,0,0,0,0,0,0,0,0,0,0,0,0]; renderGameBoard();

Reproduction:

1. Press Left arrow to merge the two 1024 tiles into 2048 (coins 250 -> 350).
2. Click Undo.
3. Press Left arrow again.
4. Check the coin balance and the Telemetry Inspector.

Expected: The 2048 reward is granted once per milestone; undoing and repeating the merge must not pay again.

Actual: Coins increase by another +100 (350 -> 450) and a second level_complete event is pushed. The reward can be repeated for every Undo charge.

Final confirming projects: **chromium, firefox, webkit**. Related automation: [regression/known-defects.spec.ts](../tests/regression/known-defects.spec.ts).

Historical application evidence: [BUG-03 screenshot](../screenshots/cross-browser/BUG-03-duplicate-reward.png). Final report evidence: [chromium](../screenshots/final-regression/chromium-html-report.png), [firefox](../screenshots/final-regression/firefox-html-report.png), [webkit](../screenshots/final-regression/webkit-html-report.png). Raw assertion details are in the confirming project's local results JSON and retry trace.

## BUG-04 — Overlays and board are not exposed to keyboard/assistive technology users

Severity: **Medium**; priority: **Medium** (workbook). Status: **Open**. Related manual ID: **GA-S20-TC-005**.

Preconditions: Game is PLAYING.

Reproduction:

1. Start a game and let it end (or click Pause).
2. Observe where keyboard focus is when the Game Over / Paused overlay opens.
3. Press Tab repeatedly.
4. Inspect the board and the overlay in DevTools > Accessibility.

Expected: Focus moves into the overlay, stays inside it until it is closed, and the overlay has a dialog role. State changes (score, lives, game over) are announced and the board has an accessible name/role.

Actual: Focus stays on the page body, New Game / Undo / D-Pad behind the overlay remain tabbable, and the file has no role="dialog", aria-modal or aria-live regions at all; the board tiles have no accessible role or label.

Final confirming projects: **chromium, webkit**. Related automation: [accessibility/semantics.spec.ts](../tests/accessibility/semantics.spec.ts).

Historical application evidence: [BUG-04 screenshot](../screenshots/accessibility/BUG-04-gameover.png). Final report evidence: [chromium](../screenshots/final-regression/chromium-html-report.png), [webkit](../screenshots/final-regression/webkit-html-report.png). Raw assertion details are in the confirming project's local results JSON and retry trace.

Firefox stopped at its keyboard-to-Pause prerequisite, so this run does not confirm the full BUG-04 contract there. Chromium and WebKit reached the focus/role/name/live-region assertions. The separate keyboard workflow can reach Submit Score/Play Again in all three engines; reachability alone does not satisfy the modal and announcement expectations. No human screen-reader speech was tested.

## BUG-05 — Power Shop header control is clipped at 320px viewport

Severity: **Low**; priority: **Low** (workbook). Status: **Open**. Related manual ID: **PS-S12-TC-002**.

Preconditions: Build 1.0 (Stable), English, browser viewport 320x812; Power Shop open.

Reproduction:

1. Open the deployed application in a 320x812 browser viewport.
2. Open Power Shop.
3. Observe the header account and QA controls.
4. Reload and repeat at 320px.
5. Compare with 375px and 768px.

Expected: Header controls should remain completely visible within the supported mobile viewport.

Actual: At width 320, the QA control spans x=293.29 to x=359.38 and is clipped on the right; document scrollWidth is 359 while viewport width is 320. Reproduced after fresh reload.

Final confirming projects: **mobile-chrome, mobile-safari**. Related automation: [mobile/responsive-layout.spec.ts](../tests/mobile/responsive-layout.spec.ts).

Historical application evidence: [BUG-05 screenshot](../screenshots/mobile/BUG-05-320px-chromium.png). Final report evidence: [mobile-chrome](../screenshots/final-regression/mobile-chrome-html-report.png), [mobile-safari](../screenshots/final-regression/mobile-safari-html-report.png). Raw assertion details are in the confirming project's local results JSON and retry trace.

## BUG-06 — Product action names do not identify their associated power-up

Severity: **Medium**; priority: **Medium** (workbook). Status: **Open**. Related manual ID: **PS-S12-TC-005**.

Preconditions: Build 1.0 (Stable), English; Heart and Undo present in the cart.

Reproduction:

1. Reload and open Power Shop.
2. Add one Heart and one Undo product.
3. Inspect the browser accessibility tree for product and cart action controls.
4. Compare Add, plus and minus accessible names across products.
5. Reload, add both products again and repeat the inspection.

Expected: Accessible product action names or named groups should identify the associated power-up.

Actual: All four catalog controls are named + Add; both cart rows expose only - and +. The controls have no product-specific aria-label/labelledby/describedby or named parent group, so a controls-only assistive navigation list cannot distinguish the target product. Reproduced after reload; icons and coupon input are labeled.

Final confirming projects: **chromium**. Related automation: [accessibility/semantics.spec.ts](../tests/accessibility/semantics.spec.ts).

Historical application evidence: [BUG-06 screenshot](../screenshots/accessibility/BUG-06-product-controls.png). Final report evidence: [chromium](../screenshots/final-regression/chromium-html-report.png). Raw assertion details are in the confirming project's local results JSON and retry trace.

The computed accessibility-tree helper uses Chromium CDP; this workflow was deliberately excluded from Firefox/WebKit selection before execution. Generic Add/plus/minus controls lack a product name or named product group initially and after reload. This is computed-name evidence, not a human screen-reader session.

## T3-NEW-01 — Rejected coupon markup creates HTML

Severity: **Medium (proposed automation assessment)**. Status: **Open**. Related manual IDs: **PS-S11-TC-003**. Final confirming projects: **chromium, firefox, webkit**.

Reproduction: Open Power Shop, add Heart, submit 1000 A characters as a coupon, then submit &lt;b&gt;QUEST10&lt;/b&gt;. Inspect the rejection notification.

Expected: Reject both strings without applying discounts or creating markup from user input.

Actual: Discount remains zero and the Heart basket remains 60 Coins, but a b element is inserted into the notification.

Related automation: [functional/power-shop.spec.ts](../tests/functional/power-shop.spec.ts). Historical application evidence: [T3-NEW-01 screenshot](../screenshots/cross-browser/T3-NEW-01-coupon-markup.png). Final report evidence: [chromium](../screenshots/final-regression/chromium-html-report.png), [firefox](../screenshots/final-regression/firefox-html-report.png), [webkit](../screenshots/final-regression/webkit-html-report.png), [mobile-chrome](../screenshots/final-regression/mobile-chrome-html-report.png), [mobile-safari](../screenshots/final-regression/mobile-safari-html-report.png).

Limitation: HTML insertion was demonstrated; JavaScript execution or a complete XSS exploit was not established.

## MOB-NEW-01 — Four-digit tile text exceeds its cell

Severity: **Medium (proposed automation assessment)**. Status: **Open**. Related manual IDs: **GA-S03-TC-004, GA-S19-TC-004**. Final confirming projects: **mobile-chrome, mobile-safari**.

Reproduction: In mobile emulation, arrange the source-permitted tile fixture containing values 2 through 8192; inspect text and cell rectangles at 1280, 768, 375 and 320 CSS pixels.

Expected: All tile text fits within its cell, using the existing one-pixel assertion tolerance.

Actual: At 320px, 1024 text spans x=107.25–155.25 while its cell spans x=108.5–154. Four-digit labels exceed the cell in both engines.

Related automation: [mobile/responsive-layout.spec.ts](../tests/mobile/responsive-layout.spec.ts). Historical application evidence: [MOB-NEW-01 screenshot](../screenshots/mobile/tile-readability-320px.png). Final report evidence: [chromium](../screenshots/final-regression/chromium-html-report.png), [firefox](../screenshots/final-regression/firefox-html-report.png), [webkit](../screenshots/final-regression/webkit-html-report.png), [mobile-chrome](../screenshots/final-regression/mobile-chrome-html-report.png), [mobile-safari](../screenshots/final-regression/mobile-safari-html-report.png).

Limitation: This is controlled-fixture geometry evidence, not natural attainment of every large tile.

## MOB-NEW-02 — WebKit board is not square at 375px

Severity: **Medium (proposed automation assessment)**. Status: **Open**. Related manual IDs: **GA-S19-TC-003**. Final confirming projects: **mobile-safari**.

Reproduction: Open Grid Arena in Mobile Safari and resize sequentially to 768px then 375px; measure the board wrapper.

Expected: The wrapper remains square within one CSS pixel.

Actual: At 375px the wrapper is 301 by 329px, a 28px difference.

Related automation: [mobile/responsive-layout.spec.ts](../tests/mobile/responsive-layout.spec.ts). Historical application evidence: [MOB-NEW-02 screenshot](../screenshots/mobile/webkit-board-375px.png). Final report evidence: [chromium](../screenshots/final-regression/chromium-html-report.png), [firefox](../screenshots/final-regression/firefox-html-report.png), [webkit](../screenshots/final-regression/webkit-html-report.png), [mobile-chrome](../screenshots/final-regression/mobile-chrome-html-report.png), [mobile-safari](../screenshots/final-regression/mobile-safari-html-report.png).

Limitation: The hard square-board assertion stops this workflow at 375px, so it provides no later 320px Grid Arena observation in that project.

## MOB-NEW-03 — Chromium narrow viewport overflows

Severity: **Medium (proposed automation assessment)**. Status: **Open**. Related manual IDs: **GA-S19-TC-003**. Final confirming projects: **mobile-chrome**.

Reproduction: Open Grid Arena in Mobile Chrome and resize through 768px and 375px to 320px; compare client, layout and scroll widths.

Expected: The 320px client viewport has no horizontal overflow.

Actual: The layout/scroll width reaches 362px while client width remains 320px.

Related automation: [mobile/responsive-layout.spec.ts](../tests/mobile/responsive-layout.spec.ts). Historical application evidence: [MOB-NEW-03 screenshot](../screenshots/mobile/chromium-viewport-320px.png). Final report evidence: [chromium](../screenshots/final-regression/chromium-html-report.png), [firefox](../screenshots/final-regression/firefox-html-report.png), [webkit](../screenshots/final-regression/webkit-html-report.png), [mobile-chrome](../screenshots/final-regression/mobile-chrome-html-report.png), [mobile-safari](../screenshots/final-regression/mobile-safari-html-report.png).

Limitation: This is viewport reflow evidence, not actual browser zoom.

## A11Y-NEW-01 — Selected active shop text has insufficient contrast

Severity: **Medium (proposed automation assessment)**. Status: **Open**. Related manual IDs: **Supplemental; no new workbook ID**. Final confirming projects: **chromium, firefox, webkit**.

Reproduction: Open Power Shop; wait for finite style transitions, sample the Add hover state, add a product and sample active Checkout text using computed foreground/background colors.

Expected: Normal-size active text reaches the applicable 4.5:1 contrast threshold.

Actual: Add hover text is 4.4668942695:1 and Checkout text is 3.7681843719:1, below 4.5:1 in all three desktop engines.

Related automation: [accessibility/semantics.spec.ts](../tests/accessibility/semantics.spec.ts). Historical application evidence: [A11Y-NEW-01 screenshot](../screenshots/accessibility/shop-text-contrast.png). Final report evidence: [chromium](../screenshots/final-regression/chromium-html-report.png), [firefox](../screenshots/final-regression/firefox-html-report.png), [webkit](../screenshots/final-regression/webkit-html-report.png), [mobile-chrome](../screenshots/final-regression/mobile-chrome-html-report.png), [mobile-safari](../screenshots/final-regression/mobile-safari-html-report.png).

Limitation: The check covers selected solid-background text samples only; it is not a complete WCAG audit, non-text contrast assessment or evaluation of every state.

## Execution issues that are not additional confirmed application bugs

Five Firefox instances failed keyboard traversal: GA-S20-TC-001, GA-S20-TC-002, GA-S20-TC-004, PS-S12-TC-004 and the BUG-04 setup. The historical negative-control reproduction on a page without QuestLab code remains documented in [remaining coverage](remaining-coverage.md). The current run reproduces the automation symptom; it does not establish a separate QuestLab defect.

Three WebKit instances failed during natural-play prerequisites: PS-S07-TC-003, E2E-02 and E2E-04. The first two ran into the real 120-second game limit before reaching the milestone; E2E-04 exceeded the 45-second test timeout before natural life loss. Their purchase assertions were not reached. Performance/host scheduling versus browser behavior was not isolated; no new application defect or successful integration outcome is claimed. The Firefox BUG-02 retry additionally timed out after its genuine Undo assertion.

All these failures remain in the published statistics. See the [failure ledger and local artifact paths](final-test-report.md). No application fixes, test suppression or assertion changes were made.
