import { test, expect } from '@playwright/test';
import { openStable, start, arrange, deadlockBoard, mergingBoard, freezeClock, coins, lives } from '../../helpers/questlab.helpers';

// These assert correct workbook expectations and deliberately remain failures
// while the reported stable-build defects exist. No test.fail()/skip() masking.
test.describe('Previously reported stable-build defects (no seeded flags)', () => {
  test.beforeEach(async ({ page }) => openStable(page));

  test('GA-S11-TC-003 - BUG-01 deadlock recovery must restore a playable board', async ({ page }, testInfo) => {
    await start(page); await arrange(page, { grid: deadlockBoard });
    await page.keyboard.press('ArrowRight'); await lives(page, 2);
    await page.screenshot({ path: testInfo.outputPath('BUG-01-deadlock.png'), fullPage: true });
    const playable = await page.evaluate('canAnyMoveBeMade()');
    expect(playable, 'BUG-01: remaining lives require a genuinely playable recovered board').toBe(true);
  });

  test('GA-S12-TC-004 - BUG-02 Play Again must restore the default Undo charge', async ({ page }, testInfo) => {
    await freezeClock(page); await start(page); await arrange(page, { grid: mergingBoard });
    await page.keyboard.press('ArrowLeft'); await page.getByTestId('btn-undo-move').click();
    await expect(page.getByTestId('undo-count')).toHaveText('0');
    await page.clock.runFor(120_000); await page.getByTestId('btn-play-again').click();
    await expect(page.getByTestId('game-state-pill')).toHaveText('PLAYING');
    await page.screenshot({ path: testInfo.outputPath('BUG-02-play-again.png'), fullPage: true });
    expect(await page.getByTestId('undo-count').innerText(), 'BUG-02: new game default Undo is 1').toBe('1');
  });

  test('GA-S13-TC-004 - BUG-03 repeated milestone after Undo must not pay twice', async ({ page }, testInfo) => {
    await start(page); await arrange(page, { grid: [1024,1024,...Array(14).fill(0)] });
    await page.keyboard.press('ArrowLeft'); await coins(page, 350);
    await page.getByTestId('btn-undo-move').click(); await page.keyboard.press('ArrowLeft');
    await page.screenshot({ path: testInfo.outputPath('BUG-03-duplicate-reward.png'), fullPage: true });
    // Immediate assertion retains the correct expected balance without a timeout delay.
    const balance = await page.getByTestId('user-coins-badge').innerText();
    expect(balance, 'BUG-03: repeating the same milestone must leave the balance at 350').toMatch(/\b350\b/);
  });
});
