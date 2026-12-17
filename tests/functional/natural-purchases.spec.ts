import { test, expect } from '@playwright/test';
import { openStable, start, readGame, board, shop, add, coins, lives, totals, products, events, toast } from '../../helpers/questlab.helpers';
import { capture, attachJSON } from '../accessibility/a11y.helpers';
import { naturalPlay } from './natural-play.helpers';

test.beforeEach(async ({ page }) => { await openStable(page); await shop(page); });

test('PS-S07-TC-003 - natural 2048 reward funds a shared-balance Boost purchase', async ({ page }, info) => {
  test.setTimeout(160_000);
  await coins(page,250); await start(page);
  await naturalPlay(page,info,'milestone');
  expect(await board(page)).toContain(2048); await coins(page,350);
  await toast(page,/Milestone 2048 Reached!/);
  expect(await events(page,'level_complete')).toHaveLength(1);
  await capture(page,info,'natural-2048-reward');
  await page.getByTestId('btn-pause-game').click(); await shop(page);
  await add(page,'item_boost'); await totals(page,90);
  await page.getByTestId('checkout-btn').click(); await coins(page,260);
  await toast(page,'Purchase complete! Power-ups activated on your account.');
  await capture(page,info,'reward-funded-purchase');
});

for (const mixed of [false,true]) {
  const id=mixed?'PS-S08-TC-010':'PS-S08-TC-001';
  test(`${id} - natural deadlock then ${mixed?'mixed effects':'Heart recovery'} preserves the paused game`, async ({ page }, info) => {
    test.setTimeout(160_000);
    await start(page); await naturalPlay(page,info,'life-loss');
    await lives(page,2); await page.getByTestId('btn-pause-game').click();
    const before=await readGame(page); expect(before.status).toBe('PAUSED');
    await capture(page,info,mixed?'mixed-before-purchase':'heart-before-purchase');
    await shop(page);
    for (const product of mixed?products:products.slice(0,1)) await add(page,product.id);
    await totals(page,mixed?240:60); await page.getByTestId('checkout-btn').click();
    await coins(page,mixed?10:190); await page.getByTestId('nav-game').click();
    await lives(page,3); const after=await readGame(page);
    expect(after).toMatchObject({status:'PAUSED',grid:before.grid,score:before.score,moves:before.moves,
      undos:before.undos+(mixed?2:0),multiplier:mixed?2:before.multiplier,timeLeft:before.timeLeft+(mixed?30:0)});
    await expect(page.getByTestId('undo-count')).toHaveText(String(after.undos));
    await expect(page.getByTestId('stat-boost')).toHaveText(`${after.multiplier}x`);
    await expect(page.getByTestId('stat-timer')).toHaveText(`${after.timeLeft}s`);
    await attachJSON(info,`${id}-before-after`,{before,after});
    await capture(page,info,mixed?'natural-mixed-effects':'natural-heart-recovery');
  });
}

test('PS-S08-TC-012 - natural timer expiry followed by Chrono does not revive GAME_OVER', async ({ page }, info) => {
  test.setTimeout(155_000);
  await start(page);
  // No clock mocking: wait for the original 120 one-second callbacks.
  await expect(page.getByTestId('game-state-pill')).toHaveText('GAME_OVER',{timeout:130_000});
  await expect(page.getByTestId('stat-timer')).toHaveText('0s');
  const before=await readGame(page); await capture(page,info,'natural-gameover');
  await shop(page); await add(page,'item_time'); await page.getByTestId('checkout-btn').click();
  await coins(page,200); await page.getByTestId('nav-game').click();
  await expect(page.getByTestId('game-state-pill')).toHaveText('GAME_OVER');
  await expect(page.getByTestId('overlay-gameover')).toBeVisible();
  await expect(page.getByTestId('stat-timer')).toHaveText('30s');
  await page.waitForTimeout(2100); // Required real-time proof that the completed timer stays stopped.
  const after=await readGame(page);
  expect(after).toMatchObject({status:'GAME_OVER',timeLeft:30,grid:before.grid,score:before.score,moves:before.moves});
  await attachJSON(info,'post-game-chrono-policy',{before,after,policy:'Purchase accepted; no automatic revival. Other revival eligibility unspecified.'});
  await capture(page,info,'post-game-chrono-no-revival');
});
