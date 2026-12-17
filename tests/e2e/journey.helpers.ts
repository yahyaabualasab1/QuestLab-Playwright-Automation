import { expect, type Page, type TestInfo } from '@playwright/test';
import { board, readGame, lives, type Game } from '../../helpers/questlab.helpers';
import { keys, project } from '../functional/natural-play.helpers';
import { attachJSON, capture } from '../accessibility/a11y.helpers';

export async function activate(page: Page, id: string, touch = false) {
  const control=page.getByTestId(id);
  if (touch) await control.tap(); else await control.click();
}

// Choose only legal moves from the observed board. No arranged grid, injected
// score/balance or direct application-function invocation is used in this suite.
export async function playMerge(page: Page, info: TestInfo, name: string, touch = false) {
  const records=[];
  for (let step=0;step<32;step++) {
    const before=await readGame(page), grid=await board(page);
    expect(before.status).toBe('PLAYING');
    const options=keys.map((key,direction)=>({key,direction,...project(grid,direction)})).filter(m=>m.changed);
    expect(options.length,'A legal natural gameplay move must be available').toBeGreaterThan(0);
    const move=options.find(m=>m.points>0)||options[step%options.length];
    if (touch) await activate(page,`dpad-${['left','up','right','down'][move.direction]}`,true);
    else await page.keyboard.press(move.key);
    const after=await readGame(page);
    expect(after.moves).toBe(before.moves+1);
    expect(after.score-before.score).toBe(move.points*before.multiplier);
    expect(await board(page)).toEqual(after.grid);
    records.push({before,after,key:move.key,basePoints:move.points,input:touch?'native D-Pad tap':'keyboard'});
    if (move.points>0) {
      await attachJSON(info,name,records);
      await displayedGame(page,after);
      return {before,after,basePoints:move.points};
    }
  }
  await attachJSON(info,name,records);
  throw new Error('No natural merge was reached within 32 legal moves');
}

export async function displayedGame(page: Page, game: Game) {
  for (const [id,value] of [['game-state-pill',game.status],['stat-score',game.score],
    ['stat-moves',game.moves],['undo-count',game.undos],['stat-boost',`${game.multiplier}x`]]) {
    await expect(page.getByTestId(String(id))).toHaveText(String(value));
  }
  await lives(page,game.lives);
  // Active time can tick between reads. Exact timer equality is checked only
  // when paused/completed, or explicitly under the lifecycle's virtual clock.
  if (game.status!=='PLAYING') await expect(page.getByTestId('stat-timer')).toHaveText(`${game.timeLeft}s`);
}

export async function unchangedPaused(page: Page, expected: Game) {
  expect(await readGame(page)).toMatchObject(expected);
  await displayedGame(page,expected);
  expect(await board(page)).toEqual(expected.grid);
}

export async function clearedBasket(page: Page) {
  await expect(page.getByTestId('header-cart-count')).toHaveText('0');
  await expect(page.getByTestId('cart-items-container')).toContainText('Cart is empty.');
  await expect(page.getByTestId('applied-coupons-list').locator('span')).toHaveCount(0);
}

export async function checkpoint(page: Page, info: TestInfo, name: string) {
  await attachJSON(info,name+'-state',await readGame(page));
  await capture(page,info,name);
}
