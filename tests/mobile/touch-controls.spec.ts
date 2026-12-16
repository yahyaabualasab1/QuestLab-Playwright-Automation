import { test, expect } from '@playwright/test';
import { openStable, arrange, board, readGame, freezeClock } from '../../helpers/questlab.helpers';
import { capture, swipe } from './mobile.helpers';

test.beforeEach(async ({ page }) => openStable(page));

const directions = [
  { id: 'GA-S17-TC-001', name: 'up', dx: 0, dy: -80, cells: [4, 8], target: 0 },
  { id: 'GA-S17-TC-002', name: 'down', dx: 0, dy: 80, cells: [0, 4], target: 12 },
  { id: 'GA-S17-TC-003', name: 'left', dx: -80, dy: 0, cells: [0, 1], target: 0 },
  { id: 'GA-S17-TC-004', name: 'right', dx: 80, dy: 0, cells: [0, 1], target: 3 },
];
for (const direction of directions) {
  test(`${direction.id} - ${direction.name} swipe moves and merges tiles with correct scoring`,
    { tag: '@mobile' }, async ({ page }, info) => {
      await page.getByTestId('overlay-start-btn').tap();
      const grid = Array(16).fill(0);
      for (const cell of direction.cells) grid[cell] = 2;
      await arrange(page, { grid, score: 0, moves: 0 });
      await swipe(page, info, direction.dx, direction.dy);
      expect((await board(page))[direction.target]).toBe(4);
      expect((await board(page)).filter(Boolean)).toHaveLength(2);
      await expect(page.getByTestId('stat-score')).toHaveText('4');
      await expect(page.getByTestId('stat-moves')).toHaveText('1');
      if (direction.name === 'left') await capture(page, info, 'gameplay');
    });
}

test('GA-S17-TC-005 GA-S17-TC-006 - short swipes are ignored and diagonal swipes use the dominant axis',
  { tag: '@mobile' }, async ({ page }, info) => {
    await page.getByTestId('overlay-start-btn').tap();
    const grid = Array(16).fill(0); grid[5] = 16;
    await arrange(page, { grid, score: 0, moves: 0 });
    await swipe(page, info, 10, 10);
    expect(await board(page)).toEqual(grid);
    await expect(page.getByTestId('stat-moves')).toHaveText('0');
    for (const [dx, dy, target] of [[70, 40, 7], [40, 70, 13]]) {
      await arrange(page, { grid, score: 0, moves: 0 });
      await swipe(page, info, dx, dy);
      expect((await board(page))[target]).toBe(16);
      await expect(page.getByTestId('stat-moves')).toHaveText('1');
      await expect(page.getByTestId('stat-score')).toHaveText('0');
    }
  });

test('GA-S16-TC-001 GA-S16-TC-002 GA-S16-TC-003 GA-S16-TC-004 GA-S16-TC-005 - native D-Pad taps and swipe state guards',
  { tag: '@mobile' }, async ({ page }, info) => {
    await freezeClock(page);
    await page.clock.runFor(4000); // Run the original transient-toast cleanup before pausing time.
    await page.getByTestId('overlay-start-btn').tap();
    const grid = Array(16).fill(0); grid[5] = 16;
    for (const [name, target] of [['up', 1], ['down', 13], ['left', 4], ['right', 7]] as const) {
      await arrange(page, { grid, score: 0, moves: 0 });
      await page.getByTestId(`dpad-${name}`).tap();
      expect((await board(page))[target]).toBe(16);
      await expect(page.getByTestId('stat-moves')).toHaveText('1');
    }
    await page.getByTestId('btn-pause-game').tap();
    await expect(page.getByTestId('game-state-pill')).toHaveText('PAUSED');
    const paused = await readGame(page);
    for (const d of directions) {
      await swipe(page, info, d.dx, d.dy);
      await page.getByTestId(`dpad-${d.name}`).tap();
    }
    expect(await readGame(page)).toEqual(paused);
    await page.getByTestId('overlay-resume-btn').tap();
    await expect(page.getByTestId('game-state-pill')).toHaveText('PLAYING');
    await arrange(page, { grid, score: 0, moves: 0 });
    await swipe(page, info, -80, 0);
    await expect(page.getByTestId('stat-moves')).toHaveText('1');
    await page.clock.runFor(120_000);
    await expect(page.getByTestId('game-state-pill')).toHaveText('GAME_OVER');
    const over = await readGame(page);
    for (const d of directions) {
      await swipe(page, info, d.dx, d.dy);
      await page.getByTestId(`dpad-${d.name}`).tap();
    }
    expect(await readGame(page)).toEqual(over);
  });
