import { test, expect } from '@playwright/test';
import { openStable, readGame, board, totals, coins, events } from '../../helpers/questlab.helpers';
import { activate, playMerge, unchangedPaused, clearedBasket, checkpoint } from './journey.helpers';

test('E2E-05 - native mobile taps preserve a pending cart, purchase charges and recover resumed gameplay',
  {tag:'@e2e'}, async ({page},info)=>{
    await openStable(page,{deterministic:false});
    await activate(page,'overlay-start-btn',true); await playMerge(page,info,'mobile-first-play',true);
    await activate(page,'btn-pause-game',true); const paused=await readGame(page);
    await activate(page,'nav-shop',true);
    await activate(page,'add-to-cart-item_undo',true); await activate(page,'qty-inc-item_undo',true);
    await activate(page,'add-to-cart-item_life',true); await totals(page,140); await coins(page,250);
    await activate(page,'nav-leaderboard',true);
    await expect(page.getByTestId('leaderboard-tbody').locator('tr')).toHaveCount(4);
    await activate(page,'nav-game',true); await unchangedPaused(page,paused);
    await activate(page,'nav-shop',true); await expect(page.getByTestId('qty-val-item_undo')).toHaveText('2');
    await expect(page.getByTestId('qty-val-item_life')).toHaveText('1');
    await expect(page.getByTestId('header-cart-count')).toHaveText('3');
    await activate(page,'checkout-btn',true); await coins(page,110); await totals(page,0); await clearedBasket(page);
    await activate(page,'nav-game',true);
    await unchangedPaused(page,{...paused,undos:paused.undos+4,lives:3});
    await activate(page,'overlay-resume-btn',true); const move=await playMerge(page,info,'mobile-resumed-play',true);
    await activate(page,'btn-undo-move',true); expect(await board(page)).toEqual(move.before.grid);
    await expect(page.getByTestId('stat-score')).toHaveText(String(move.before.score));
    await expect(page.getByTestId('undo-count')).toHaveText('4');
    await activate(page,'btn-pause-game',true); const final=await readGame(page);
    await activate(page,'nav-leaderboard',true); await coins(page,110);
    await activate(page,'nav-game',true); await unchangedPaused(page,final);
    expect(await events(page,'purchase')).toEqual([expect.objectContaining({value:140,
      items:[{id:'item_undo',qty:2},{id:'item_life',qty:1}]})]);
    await checkpoint(page,info,'mobile-touch-cart-purchase-recovery');
  });
