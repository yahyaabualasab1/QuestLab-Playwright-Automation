import { test, expect } from '@playwright/test';
import { openStable, start, readGame, board, shop, add, coupon, totals, coins, events, toast,
  products, freezeClock } from '../../helpers/questlab.helpers';
import { naturalPlay } from '../functional/natural-play.helpers';
import { attachJSON } from '../accessibility/a11y.helpers';
import { activate, playMerge, displayedGame, unchangedPaused, clearedBasket, checkpoint } from './journey.helpers';

test.beforeEach(async ({page})=>openStable(page));

test('E2E-01 - play, preserve a pending basket across sections, purchase, resume and spend an Undo charge',
  {tag:'@e2e'}, async ({page},info)=>{
    await test.step('Start and score through natural keyboard play',async()=>{
      await start(page); await playMerge(page,info,'first-session-play');
      await activate(page,'btn-pause-game');
    });
    const paused=await readGame(page);
    await test.step('Build a basket, browse Leaderboard, then verify both game and cart continuity',async()=>{
      await shop(page); await add(page,'item_undo'); await add(page,'item_time'); await totals(page,90);
      await coins(page,250); await activate(page,'nav-leaderboard');
      await expect(page.getByTestId('leaderboard-tbody').locator('tr')).toHaveCount(4);
      await activate(page,'nav-game'); await unchangedPaused(page,paused);
      await shop(page); await totals(page,90);
      for(const id of ['item_undo','item_time']) await expect(page.getByTestId(`qty-val-${id}`)).toHaveText('1');
      await activate(page,'checkout-btn'); await coins(page,160); await totals(page,0); await clearedBasket(page);
    });
    await activate(page,'nav-game'); const purchased=await readGame(page);
    expect(purchased).toMatchObject({...paused,undos:paused.undos+2,timeLeft:paused.timeLeft+30});
    await displayedGame(page,purchased);
    await test.step('Resume and consume the purchased charge to recover the next natural move',async()=>{
      await activate(page,'overlay-resume-btn'); const move=await playMerge(page,info,'resumed-session-play');
      await activate(page,'btn-undo-move');
      expect(await board(page)).toEqual(move.before.grid);
      await expect(page.getByTestId('stat-score')).toHaveText(String(move.before.score));
      await expect(page.getByTestId('undo-count')).toHaveText('2');
      await activate(page,'btn-pause-game'); await coins(page,160);
    });
    expect(await events(page,'purchase')).toEqual([expect.objectContaining({value:90,
      items:[{id:'item_undo',qty:1},{id:'item_time',qty:1}]})]);
    await checkpoint(page,info,'pause-purchase-resume-undo');
  });

test('E2E-02 - naturally earned reward funds two products and carries their effects into resumed play',
  {tag:'@e2e'}, async ({page},info)=>{
    test.setTimeout(160_000);
    await start(page);
    await test.step('Earn the first 2048 reward through the existing natural-play strategy',async()=>{
      await naturalPlay(page,info,'milestone'); await coins(page,350);
      expect(await board(page)).toContain(2048);
      expect(await events(page,'level_complete')).toHaveLength(1);
      await checkpoint(page,info,'earned-reward');
    });
    await activate(page,'btn-pause-game'); const paused=await readGame(page);
    await shop(page); await add(page,'item_undo'); await add(page,'item_boost'); await totals(page,130);
    await activate(page,'checkout-btn'); await coins(page,220); await clearedBasket(page);
    await activate(page,'nav-leaderboard');
    await expect(page.getByTestId('leaderboard-tbody').locator('tr')).toHaveCount(4);
    await activate(page,'nav-game');
    const inventory={...paused,undos:paused.undos+2,multiplier:2};
    await unchangedPaused(page,inventory);
    await activate(page,'overlay-resume-btn');
    const merge=await playMerge(page,info,'reward-funded-boosted-play');
    expect(merge.after.score-merge.before.score).toBe(merge.basePoints*2);
    await activate(page,'btn-pause-game'); await coins(page,220);
    expect((await readGame(page)).undos).toBe(3);
    expect(await events(page,'level_complete')).toHaveLength(1);
    expect(await events(page,'purchase')).toEqual([expect.objectContaining({value:130,
      items:[{id:'item_undo',qty:1},{id:'item_boost',qty:1}]})]);
    await checkpoint(page,info,'reward-products-resumed-play');
  });

test('E2E-03 - Game Over score survives publication and Play Again restores a complete new-session inventory',
  {tag:'@e2e'}, async ({page},info)=>{
    // Reuse original timer callbacks under virtual time; wall-clock expiry was
    // already verified. This journey tests lifecycle continuity, not elapsed time.
    await freezeClock(page); await page.clock.runFor(4000); await start(page);
    const first=await playMerge(page,info,'pre-undo-natural-play');
    await activate(page,'btn-undo-move');
    expect(await board(page)).toEqual(first.before.grid);
    await expect(page.getByTestId('undo-count')).toHaveText('0');
    await playMerge(page,info,'score-to-publish'); const finished=await readGame(page);
    expect(finished.score).toBeGreaterThan(0);
    await page.clock.runFor(120_000);
    await expect(page.getByTestId('game-state-pill')).toHaveText('GAME_OVER');
    await expect(page.getByTestId('gameover-reason')).toHaveText('Time Expired!');
    await expect(page.getByTestId('final-score-display')).toHaveText(String(finished.score));
    await activate(page,'btn-submit-score');
    await expect(page.getByTestId('view-leaderboard')).toBeVisible();
    await toast(page,`Score (${finished.score}) published to Leaderboard!`);
    const rows=page.getByTestId('leaderboard-tbody').locator('tr'); await expect(rows).toHaveCount(5);
    const player=rows.filter({hasText:'Alex_QA'}); await expect(player).toHaveCount(1);
    await expect(player.locator('td').nth(2)).toHaveText(String(finished.score));
    await expect(player.locator('td').nth(3)).toHaveText('1.0');
    const scores=await rows.evaluateAll(rs=>rs.map(r=>Number(r.children[2].textContent)));
    expect(scores).toEqual([...scores].sort((a,b)=>b-a));
    const simulated=JSON.parse(await page.getByTestId('raw-api-json').innerText());
    expect(simulated.count).toBe(5); expect(simulated.records.map((r:{score:number})=>r.score)).toEqual(scores);
    expect(await events(page,'score_submitted')).toEqual([expect.objectContaining({score:finished.score,player:'Alex_QA'})]);
    await checkpoint(page,info,'published-final-score');
    await activate(page,'nav-game'); await expect(page.getByTestId('game-state-pill')).toHaveText('GAME_OVER');
    expect(await board(page)).toEqual(finished.grid);
    await activate(page,'btn-play-again'); const restarted=await readGame(page);
    expect(restarted).toMatchObject({status:'PLAYING',score:0,moves:0,lives:3,timeLeft:120,multiplier:1});
    expect(restarted.grid.filter(Boolean)).toHaveLength(2); await displayedGame(page,restarted); await coins(page,250);
    await checkpoint(page,info,'BUG-02-restarted-inventory');
    expect.soft(restarted.undos,'Workbook BUG-02: Play Again must restore the default one Undo charge').toBe(1);
    await activate(page,'nav-leaderboard'); await expect(rows).toHaveCount(5);
    await expect(player.locator('td').nth(2)).toHaveText(String(finished.score));
    await activate(page,'nav-game'); expect((await readGame(page)).score).toBe(0);
    await attachJSON(info,'lifecycle-final-score-and-restart',{finished,restarted,leaderboardScores:scores});
  });

test('E2E-04 - reject an unaffordable basket, recover with coupons, then use mixed power-ups in the same game',
  {tag:'@e2e'}, async ({page},info)=>{
    await start(page); await naturalPlay(page,info,'life-loss'); await activate(page,'btn-pause-game');
    const paused=await readGame(page); expect(paused.lives).toBe(2);
    await shop(page); for(const p of products)await add(page,p.id); await add(page,'item_undo');
    await totals(page,280); await activate(page,'checkout-btn');
    await toast(page,'Insufficient Quest Coins! Need 280, have 250.'); await coins(page,250);
    expect(await events(page,'purchase')).toHaveLength(0);
    await activate(page,'nav-game'); await unchangedPaused(page,paused);
    await shop(page); await coupon(page,'QUEST10'); await coupon(page,'SAVE20'); await totals(page,280,30,250);
    await expect(page.getByTestId('header-cart-count')).toHaveText('5');
    await activate(page,'nav-leaderboard'); await activate(page,'nav-game'); await unchangedPaused(page,paused);
    await shop(page); await totals(page,280,30,250);
    await expect(page.getByTestId('qty-val-item_undo')).toHaveText('2');
    await expect(page.getByTestId('applied-coupons-list').locator('span')).toHaveCount(2);
    await activate(page,'checkout-btn'); await coins(page,0); await totals(page,0); await clearedBasket(page);
    await activate(page,'nav-game');
    const applied={...paused,lives:3,undos:paused.undos+4,multiplier:2,timeLeft:paused.timeLeft+30};
    await unchangedPaused(page,applied); await checkpoint(page,info,'coupon-recovery-mixed-effects');
    await activate(page,'overlay-resume-btn'); const move=await playMerge(page,info,'coupon-funded-boosted-play');
    expect(move.after.score-move.before.score).toBe(move.basePoints*2);
    await activate(page,'btn-undo-move'); expect(await board(page)).toEqual(move.before.grid);
    await expect(page.getByTestId('stat-score')).toHaveText(String(move.before.score));
    await expect(page.getByTestId('undo-count')).toHaveText('4');
    await activate(page,'btn-pause-game'); const retained=await readGame(page);
    await shop(page); await clearedBasket(page); await totals(page,0); await coins(page,0);
    expect(await events(page,'purchase')).toEqual([expect.objectContaining({value:250,items:products.map(p=>({id:p.id,qty:p.id==='item_undo'?2:1}))})]);
    await activate(page,'nav-game'); await unchangedPaused(page,retained);
    await checkpoint(page,info,'coupon-effects-used-and-retained');
  });
