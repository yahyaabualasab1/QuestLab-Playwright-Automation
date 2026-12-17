import { test, expect } from '@playwright/test';
import { realTimerCase } from './real-time.helpers';
import { openStable, start, readGame, board, arrange, mergingBoard, deadlockBoard,
  freezeClock, lives, initialStats, shop, add, coins, events, toast } from '../../helpers/questlab.helpers';

test.beforeEach(async ({ page }) => openStable(page));

test('GA-S01-TC-001 GA-S01-TC-002 GA-S01-TC-003 GA-S01-TC-004 GA-S01-TC-005 - Initial menu, empty 4x4 board, statistics and controls', { tag: '@smoke' }, async ({ page }) => {
  await expect(page.getByTestId('game-state-pill')).toHaveText('MENU');
  expect((await readGame(page)).status).toBe('MENU');
  expect(await board(page)).toEqual(Array(16).fill(0));
  const dimensions = await page.getByTestId('game-grid').evaluate(element => {
    const style = getComputedStyle(element);
    return [style.gridTemplateRows.split(' ').length, style.gridTemplateColumns.split(' ').length];
  });
  expect(dimensions).toEqual([4, 4]);
  await initialStats(page);
  await expect(page.getByTestId('overlay-menu')).toBeVisible();
  await expect(page.getByTestId('overlay-start-btn')).toBeEnabled();
  await expect(page.getByTestId('overlay-paused')).toBeHidden();
  await expect(page.getByTestId('overlay-gameover')).toBeHidden();
  await expect(page.getByTestId('btn-pause-game')).toBeDisabled();
  await freezeClock(page);
  await page.clock.runFor(3000);
  await initialStats(page);
  expect((await readGame(page)).status).toBe('MENU');
});

test('GA-S02-TC-001 GA-S02-TC-002 GA-S02-TC-003 GA-S03-TC-001 GA-S03-TC-002 GA-S11-TC-001 GA-S14-TC-001 - Start renders two valid tiles and default statistics', { tag: '@smoke' }, async ({ page }) => {
  await freezeClock(page);
  await start(page);
  await initialStats(page);
  const grid = await board(page);
  expect(grid).toHaveLength(16);
  expect(grid.filter(Boolean)).toHaveLength(2);
  expect(grid.filter(Boolean).every(value => [2, 4].includes(value))).toBe(true);
  await expect(page.getByTestId('game-grid').locator('[data-value="0"]')).toHaveCount(14);
  for (let i = 0; i < 16; i++) await expect(page.getByTestId(`grid-cell-${i}`)).toHaveText(grid[i] ? String(grid[i]) : '');
  const dimensions = await page.getByTestId('game-grid').evaluate(element => {
    const s = getComputedStyle(element);
    return [s.gridTemplateRows.split(' ').length, s.gridTemplateColumns.split(' ').length];
  });
  expect(dimensions).toEqual([4, 4]);
});

test('GA-S02-TC-004 GA-S08-TC-001 - Original countdown ticks once per second', async ({ page }, info) => {
  await freezeClock(page); await start(page);
  for (let second = 1; second <= 5; second++) {
    await page.clock.runFor(1000);
    await expect(page.getByTestId('stat-timer')).toHaveText(`${120 - second}s`);
  }
  await realTimerCase(page,info,'start');
});

test('GA-S02-TC-005 - New Game resets an active board and core statistics', async ({ page }) => {
  await freezeClock(page); await start(page); await arrange(page, { grid: mergingBoard });
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('stat-score')).toHaveText('4');
  await expect(page.getByTestId('stat-moves')).toHaveText('1');
  await page.getByTestId('btn-new-game').click();
  await initialStats(page);
  expect((await board(page)).filter(Boolean)).toHaveLength(2);
  await expect(page.getByTestId('game-state-pill')).toHaveText('PLAYING');
});

const directions = [
  { name: 'up', key: 'ArrowUp', wasd: 'w', target: 1 },
  { name: 'down', key: 'ArrowDown', wasd: 's', target: 13 },
  { name: 'left', key: 'ArrowLeft', wasd: 'a', target: 4 },
  { name: 'right', key: 'ArrowRight', wasd: 'd', target: 7 },
];
for (const [index, direction] of directions.entries()) {
  test(`GA-S04-TC-00${index + 1} GA-S16-TC-00${index + 1} - ${direction.name} movement through keyboard and D-Pad`, async ({ page }) => {
    await start(page);
    for (const control of ['keyboard', 'dpad']) {
      await test.step(`${control} moves the arranged tile ${direction.name}`, async () => {
        const grid = Array(16).fill(0); grid[5] = 16;
        await arrange(page, { grid, moves: 0 });
        if (control === 'keyboard') await page.keyboard.press(direction.key);
        else await page.getByTestId(`dpad-${direction.name}`).click();
        expect((await board(page))[direction.target]).toBe(16);
        expect((await board(page)).filter(Boolean)).toHaveLength(2);
        await expect(page.getByTestId('stat-moves')).toHaveText('1');
      });
    }
  });
}

test('GA-S03-TC-003 GA-S05-TC-001 GA-S05-TC-002 GA-S07-TC-001 GA-S07-TC-002 - Merge updates board, score and moves', async ({ page }) => {
  await start(page); await arrange(page, { grid: mergingBoard });
  await page.keyboard.press('ArrowLeft');
  expect((await board(page))[0]).toBe(4);
  expect((await board(page)).filter(Boolean)).toHaveLength(2);
  expect(await board(page)).toEqual((await readGame(page)).grid);
  await expect(page.getByTestId('stat-score')).toHaveText('4');
  await expect(page.getByTestId('stat-moves')).toHaveText('1');
});

test('GA-S05-TC-003 GA-S05-TC-004 - Independent pairs merge once per move', async ({ page }) => {
  await start(page);
  for (const [row, expected, score] of [
    [[2,2,4,4], [4,8], 12], [[2,2,2,0], [4,2], 4], [[2,2,2,2], [4,4], 8],
  ] as [number[], number[], number][]) {
    await arrange(page, { grid: [...row, ...Array(12).fill(0)], score: 0 });
    await page.keyboard.press('ArrowLeft');
    expect((await board(page)).slice(0, 2)).toEqual(expected);
    await expect(page.getByTestId('stat-score')).toHaveText(String(score));
  }
});

test('GA-S05-TC-005 GA-S14-TC-002 GA-S14-TC-003 - Purchased boost doubles merge points', async ({ page }) => {
  await start(page); await page.getByTestId('btn-pause-game').click();
  await shop(page); await add(page, 'item_boost'); await page.getByTestId('checkout-btn').click();
  await coins(page, 160); await page.getByTestId('nav-game').click();
  await expect(page.getByTestId('stat-boost')).toHaveText('2x');
  await arrange(page, { grid: mergingBoard });
  await page.getByTestId('overlay-resume-btn').click(); await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('stat-score')).toHaveText('8');
});

test('GA-S06-TC-001 GA-S06-TC-002 GA-S06-TC-003 GA-S06-TC-004 - Invalid move preserves board, moves, score and occupied count', async ({ page }) => {
  await start(page);
  const grid = [2,4,8,16,...Array(12).fill(0)];
  await arrange(page, { grid, score: 12, moves: 3 });
  await page.keyboard.press('ArrowLeft');
  expect(await board(page)).toEqual(grid);
  expect((await board(page)).filter(Boolean)).toHaveLength(4);
  await expect(page.getByTestId('stat-score')).toHaveText('12');
  await expect(page.getByTestId('stat-moves')).toHaveText('3');
});

test('GA-S07-TC-003 GA-S11-TC-002 - Deadlock decrements displayed lives', async ({ page }) => {
  await start(page); await arrange(page, { grid: deadlockBoard });
  await page.keyboard.press('ArrowRight'); await lives(page, 2);
  expect((await readGame(page)).lives).toBe(2);
});

test('GA-S07-TC-004 - All displayed statistics track actual state after several moves', async ({ page }) => {
  await freezeClock(page); await start(page); await arrange(page, { grid: mergingBoard });
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowRight');
  const game = await readGame(page);
  expect(game.moves).toBe(2); expect(game.score).toBeGreaterThanOrEqual(4);
  for (const [id, value] of [['stat-score', game.score], ['stat-moves', game.moves], ['undo-count', game.undos]])
    await expect(page.getByTestId(String(id))).toHaveText(String(value));
  await expect(page.getByTestId('stat-timer')).toHaveText(`${game.timeLeft}s`);
  await expect(page.getByTestId('stat-boost')).toHaveText(`${game.multiplier}x`);
  await lives(page, game.lives);
});

test('GA-S08-TC-002 GA-S08-TC-003 GA-S08-TC-004 GA-S12-TC-001 GA-S12-TC-003 - Timer expiry shows correct final score and stops at zero', async ({ page }) => {
  await freezeClock(page); await start(page); await arrange(page, { grid: mergingBoard });
  await page.keyboard.press('ArrowLeft');
  await page.clock.runFor(120_000);
  await expect(page.getByTestId('game-state-pill')).toHaveText('GAME_OVER');
  await expect(page.getByTestId('overlay-gameover')).toBeVisible();
  await expect(page.getByTestId('gameover-reason')).toHaveText('Time Expired!');
  await expect(page.getByTestId('final-score-display')).toHaveText('4');
  await page.clock.runFor(5000);
  await expect(page.getByTestId('stat-timer')).toHaveText('0s');
  expect((await readGame(page)).timeLeft).toBe(0);
});

test('GA-S09-TC-001 GA-S09-TC-002 GA-S09-TC-003 GA-S09-TC-004 GA-S16-TC-005 - Pause blocks all inputs and timer; resume accepts movement', { tag: '@smoke' }, async ({ page }, info) => {
  await freezeClock(page); await start(page); await arrange(page, { grid: mergingBoard });
  await page.getByTestId('btn-pause-game').click();
  await expect(page.getByTestId('game-state-pill')).toHaveText('PAUSED');
  const before = await board(page);
  for (const direction of directions) {
    await page.keyboard.press(direction.key);
    await page.getByTestId(`dpad-${direction.name}`).click();
  }
  await page.clock.runFor(5000);
  expect(await board(page)).toEqual(before);
  await expect(page.getByTestId('stat-moves')).toHaveText('0');
  await expect(page.getByTestId('stat-timer')).toHaveText('120s');
  await page.getByTestId('overlay-resume-btn').click();
  await expect(page.getByTestId('game-state-pill')).toHaveText('PLAYING');
  await page.keyboard.press('ArrowLeft'); await expect(page.getByTestId('stat-moves')).toHaveText('1');
  await realTimerCase(page,info,'paused');
});

test('GA-S09-TC-005 - Repeated pause/resume retains a single timer and unchanged board', async ({ page }, info) => {
  await freezeClock(page); await start(page); const before = await board(page);
  for (let i = 0; i < 3; i++) {
    await page.getByTestId('btn-pause-game').click();
    await page.getByTestId('overlay-resume-btn').click();
  }
  await page.clock.runFor(5000);
  await expect(page.getByTestId('stat-timer')).toHaveText('115s');
  await expect(page.getByTestId('game-state-pill')).toHaveText('PLAYING');
  expect(await board(page)).toEqual(before); await expect(page.getByTestId('stat-moves')).toHaveText('0');
  await realTimerCase(page,info,'cycles');
});

test('GA-S10-TC-001 GA-S10-TC-002 GA-S10-TC-003 GA-S10-TC-005 - Undo restores board and score, consumes one charge, rejects exhausted use', async ({ page }) => {
  await start(page); await arrange(page, { grid: mergingBoard });
  await page.keyboard.press('ArrowLeft'); await expect(page.getByTestId('stat-score')).toHaveText('4');
  await page.getByTestId('btn-undo-move').click();
  expect(await board(page)).toEqual(mergingBoard);
  await expect(page.getByTestId('stat-score')).toHaveText('0');
  await expect(page.getByTestId('undo-count')).toHaveText('0');
  await page.getByTestId('btn-undo-move').click();
  expect(await board(page)).toEqual(mergingBoard);
  await expect(page.getByTestId('undo-count')).toHaveText('0');
  await toast(page, 'No Undo charges left! Visit Power Shop to buy more.');
});

test('GA-S10-TC-004 - Undo before any move preserves new game state', async ({ page }) => {
  await freezeClock(page); await start(page); const before = await readGame(page);
  await page.getByTestId('btn-undo-move').click();
  expect(await readGame(page)).toEqual(before); await toast(page, 'Nothing to undo yet!');
});

test('GA-S11-TC-004 GA-S12-TC-002 - Final deadlock life loss shows Game Over', async ({ page }) => {
  await start(page); await arrange(page, { grid: deadlockBoard, lives: 1 });
  await page.keyboard.press('ArrowRight'); await lives(page, 0);
  await expect(page.getByTestId('game-state-pill')).toHaveText('GAME_OVER');
  await expect(page.getByTestId('overlay-gameover')).toBeVisible();
  await expect(page.getByTestId('gameover-reason')).toHaveText('Out of Lives & Moves!');
});

test('GA-S13-TC-001 GA-S13-TC-002 GA-S13-TC-003 - First 2048 merge awards 100 coins and tracks the milestone', async ({ page }) => {
  await start(page); await arrange(page, { grid: [1024,1024,...Array(14).fill(0)] });
  await page.keyboard.press('ArrowLeft');
  expect((await board(page))[0]).toBe(2048); await coins(page, 350);
  await toast(page, /Milestone 2048 Reached!/);
  const event = await events(page, 'level_complete');
  expect(event).toHaveLength(1); expect(event[0]).toMatchObject({ score: 2048, moves: 1 });
  await expect(page.getByTestId('telemetry-datalayer-view')).toContainText('level_complete');
});

test('GA-S15-TC-001 GA-S15-TC-002 - Arrow and WASD keys move tiles in each corresponding direction', async ({ page }) => {
  await start(page);
  for (const direction of directions) for (const key of [direction.key, direction.wasd, direction.wasd.toUpperCase()]) {
    const grid = Array(16).fill(0); grid[5] = 16;
    await arrange(page, { grid }); await page.keyboard.press(key);
    expect((await board(page))[direction.target]).toBe(16);
  }
});

test('GA-S15-TC-003 - WASD typed in a text field never moves the board', async ({ page }) => {
  await start(page); const before = await board(page);
  await page.getByTestId('ai-chat-input').fill('wasd WASD');
  await page.getByTestId('ai-chat-input').pressSequentially('wasd');
  expect(await board(page)).toEqual(before); await expect(page.getByTestId('stat-moves')).toHaveText('0');
});

test('GA-S15-TC-004 - Arrow gameplay does not scroll the desktop page', async ({ page }) => {
  await start(page); await page.evaluate(() => window.scrollTo(0, 0));
  const before = await page.evaluate(() => window.scrollY);
  for (const d of directions) await page.keyboard.press(d.key);
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test('GA-S18-TC-001 GA-S18-TC-002 GA-S18-TC-003 GA-S18-TC-004 - Start, pause, resume and Game Over events include final game information', async ({ page }) => {
  await freezeClock(page); await start(page);
  expect(await events(page, 'game_start')).toHaveLength(1);
  await page.getByTestId('btn-pause-game').click(); expect(await events(page, 'game_paused')).toHaveLength(1);
  await page.getByTestId('overlay-resume-btn').click(); expect(await events(page, 'game_resumed')).toHaveLength(1);
  await arrange(page, { grid: mergingBoard }); await page.keyboard.press('ArrowLeft');
  await page.clock.runFor(120_000);
  const over = await events(page, 'game_over'); expect(over).toHaveLength(1);
  expect(over[0]).toMatchObject({ final_score: 4, moves: 1, reason: 'Time Expired!' });
  for (const name of ['game_start', 'game_paused', 'game_resumed', 'game_over'])
    await expect(page.getByTestId('telemetry-datalayer-view')).toContainText(name);
});

test('GA-S12-TC-005 - Submit the final score from Game Over and receive confirmation', async ({ page }) => {
  await freezeClock(page); await start(page); await arrange(page, { grid: mergingBoard });
  await page.keyboard.press('ArrowLeft'); await page.clock.runFor(120_000);
  await expect(page.getByTestId('overlay-gameover')).toBeVisible();
  await page.getByTestId('btn-submit-score').click();
  await expect(page.getByTestId('view-leaderboard')).toBeVisible();
  await toast(page, 'Score (4) published to Leaderboard!');
  const row = page.getByTestId('leaderboard-tbody').locator('tr').filter({ hasText: 'Alex_QA' });
  await expect(row).toHaveCount(1); await expect(row.locator('td').nth(2)).toHaveText('4');
  await expect(page.getByTestId('leaderboard-tbody').locator('tr')).toHaveCount(5);
});
