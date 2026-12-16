# Structural refactoring audit - 16 December 2026

> Current repository setup: the unchanged [QuestLab HTML](../app/questlab_qa_training_sandbox.html) and [manual testing workbook](../references/QuestLab_Manual_Testing_Power_Shop_Executed.xlsx) are now included in Git. Follow the [current clone-and-run instructions](../README.md#application-and-testing-reference). Statements below about obtaining separate copies, exclusions or unpublished originals describe the earlier policy at the time of the recorded work; historical commands, results and evidence are preserved.


This commit reorganizes the existing automation by testing area. No workflow,
assertion, expected result, manual ID, tag or application behavior was redesigned.
Validation is structural only; full runtime regression remains pending.

## Baseline

- Repository: `https://github.com/yahyaabualasab1/QuestLab-Playwright-Automation.git`.
- Branch: `main`; origin matched the intended repository; working tree was clean.
- HEAD: `7482aa95f421c1c736e6279f259d805b9994b6ac`.
- Four existing commits were present. This refactor adds one descendant commit
  without rewriting that history.
- The audit recorded complete test/helper sources, documentation, test discovery,
  matrix rows and SHA-256 hashes locally in `.temp/structural-refactor/`.

## Previous and new structure

| Before | After |
| --- | --- |
| `tests/setup/` | `tests/smoke/` |
| `tests/task1-network/`, `tests/task2-mocking/` | `tests/network/` |
| Functional specs under `tests/task3-cross-browser/` | `tests/functional/` |
| Stable defect spec under `tests/task3-cross-browser/` | `tests/regression/` |
| Helper under `tests/task3-cross-browser/` | `helpers/` |
| READMEs inside numbered task folders | Feature-named execution records in `docs/` |
| Empty `task4-screenshots`, `task5-video`, `task6-trace`, `task7-mobile`, `final-practical` areas | Planned `mobile`, `accessibility`, `diagnostics`, `e2e` areas |

The four planned directories contain `.gitkeep` placeholders only. Eight redundant
old placeholders and only empty obsolete directories were retired. Necessary
infrastructure, local references and generated artifacts were retained.

## File migration

| Original file | Current file |
| --- | --- |
| `tests/setup/smoke.spec.ts` | [tests/smoke/smoke.spec.ts](../tests/smoke/smoke.spec.ts) |
| `tests/task1-network/network.spec.ts` | [tests/network/network.spec.ts](../tests/network/network.spec.ts) |
| `tests/task2-mocking/mocking.spec.ts` | [tests/network/mocking.spec.ts](../tests/network/mocking.spec.ts) |
| `tests/task3-cross-browser/grid-arena.spec.ts` | [tests/functional/grid-arena.spec.ts](../tests/functional/grid-arena.spec.ts) |
| `tests/task3-cross-browser/power-shop.spec.ts` | [tests/functional/power-shop.spec.ts](../tests/functional/power-shop.spec.ts) |
| `tests/task3-cross-browser/known-defects.spec.ts` | [tests/regression/known-defects.spec.ts](../tests/regression/known-defects.spec.ts) |
| `tests/task3-cross-browser/helpers.ts` | [helpers/questlab.helpers.ts](../helpers/questlab.helpers.ts) |
| `tests/task1-network/README.md` | [docs/network-interception.md](network-interception.md) |
| `tests/task2-mocking/README.md` | [docs/response-mocking.md](response-mocking.md) |
| `tests/task3-cross-browser/README.md` | [docs/cross-browser-execution.md](cross-browser-execution.md) |
| Previous root README content | [docs/training-history.md](training-history.md) |

Tracked files were moved with Git. The helper is byte-preserved; the three
functional/regression specs change only the import from `./helpers` to
`../../helpers/questlab.helpers`. The smoke, network and mocking sources are
unchanged after relocation. `tsconfig.json` explicitly includes `helpers/**/*.ts`
and retains all existing compiler options. No Page Object Model or dependency
was added.

## Before/after inventories

| Metric | Before | After |
| --- | --- | --- |
| Source `test()` declaration sites | 83 | 83 |
| Expanded unique workflows | 88 | 88 |
| Literal `expect()` call sites, including helpers | 287 | 287 |
| Spec files | 6 | 6 |
| Chromium instances | 88 | 88 |
| Firefox instances | 88 | 88 |
| WebKit instances | 88 | 88 |
| Mobile Chrome instances | 88 | 88 |
| Mobile Safari instances | 88 | 88 |
| All discovered instances | 440 | 440 |

There is no discrepancy in the expected 88 expanded workflows. The distinction
from 83 declaration sites comes from parameterized loops. Per project, the six
files discover: smoke 1, Grid Arena 26, Power Shop 48, network 4, mocking 6 and
known-defect regression 3. Existing tags remain five `@smoke` workflows and six
`@mock` workflows per project.

Before/after JSON discovery inventories were compared with normalized file
locations and unchanged titles, describe blocks, tags, annotations, expected
statuses and timeouts. Both inventories contain zero executed attempts.
Complete source-text comparison permits only the three import substitutions,
preserving the actual assertion bodies and controlled prerequisites.

## Commands and lightweight validation

`npm run typecheck` passed. `npm test -- --list` discovered 440 instances in six
files. The following command scopes were also checked using listing only:

| Script / scope | Discovered instances |
| --- | --- |
| `test:smoke` | 5 |
| `test:functional` | 370 |
| `test:network` | 50 |
| `test:mocking` | 30 |
| `test:regression` | 15 |
| `test:desktop` | 264 |
| `test:setup` compatibility command | 5 |
| `test:desktop -- tests/functional tests/regression` | 231 |

The compatibility command directly invokes the wrapper so arguments such as
`--list` pass through correctly. An initial nested-npm alias consumed that flag;
its validation stopped at `spawn EPERM` before any test attempts executed. The
alias was corrected and its five-instance listing verified. No browser or test
body was executed as validation of this refactor.

Configured HTML/JSON reporters refreshed their output even during listing. The
preserved pre-refactor archive remained intact. After command checks, 207 report
and artifact files were restored from `.temp/task3-final-run/` and byte-compared
against that archive. Discovery reports/inventories are retained separately in
`.temp/structural-refactor/`; they are not presented as new execution results.

The wrapper, server, Playwright configuration, dependencies, browser installations,
one-worker policy and storage configuration were not changed. Existing working
infrastructure commands remain available. Current commands are listed in the
[root overview](../README.md).

## Traceability and findings

All 149 matrix records were compared field-by-field before and after migration,
allowing only the automation-reference cell to change. The coverage remains
113 full, 6 partial, 4 defect-blocked and 26 unimplemented cases. Original IDs,
scenario summaries, historical execution statuses, defect mappings and planned
training stages remain unchanged. Existing discovery titles retain 123 manual IDs.

The four confirmed findings remain documented with unchanged correct assertions:
BUG-01, BUG-02 and BUG-03 in the regression spec, and T3-NEW-01 in the functional
Power Shop spec. The workbook's separate six-report mapping is preserved.
Nothing was fixed, weakened, skipped or marked expected-failure for this refactor.

## Documentation and evidence preservation

The three task READMEs were moved into named historical records. The complete
previous root overview was preserved in `training-history.md`. Historical result
values, methodology, limitations and original command blocks remain intact;
banners clearly distinguish pre-refactor runs from current command equivalents.
Relative Markdown links and active implementation references were rebased.
Every local Markdown link was checked against the resulting file structure.

| Original evidence directory | Current directory | Images |
| --- | --- | --- |
| `screenshots/setup/` | `screenshots/setup/` (unchanged) | 1 |
| `screenshots/task1-network/` | `screenshots/network-interception/` | 1 |
| `screenshots/task2-mocking/` | `screenshots/response-mocking/` | 1 |
| `screenshots/task3-cross-browser/` | `screenshots/cross-browser/` | 8 |

All 11 image SHA-256 hashes match the baseline. No image was edited or removed.
Old spec paths visible inside screenshots are authentic historical evidence.
Ignore rules changed only the necessary evidence directory paths; all original
reference, cache, binary, profile, report, artifact, log and secret exclusions remain.

## Protected files and limitations

SHA-256 verification covered the original HTML, Excel workbook, package lockfile,
Playwright configuration, `.npmrc`, `.vscode/settings.json` and all six existing
scripts. All 12 hashes are unchanged. Dependency metadata and compiler options
were compared separately and remain unchanged. Both local reference files remain
ignored and untracked; no generated reports or private references are published.

`git diff --check`, import resolution, historical-document content preservation,
link validation and source/inventory comparison passed before publication.
No full 231-instance desktop execution or other runtime regression was performed.
Structural checks do not prove complete runtime equivalence. The four open
application findings, virtual-time/controlled-state limitations and outstanding
manual cases remain. Planned mobile/accessibility/diagnostics/E2E work remains
unimplemented.
