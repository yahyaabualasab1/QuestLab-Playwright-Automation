import { test, expect } from '@playwright/test';
import { project, keys } from './natural-play.helpers';
import { sampleCountdown, timerValue, realTimeContext } from './real-time.helpers';
import { attachJSON } from '../accessibility/a11y.helpers';
import { openStable, shop, add, coupon, totals, coins, toast, products, start,
  initialStats, lives, freezeClock, board, readGame, arrange, mergingBoard, events } from '../../helpers/questlab.helpers';

test.beforeEach(async ({ page }) => { await openStable(page); await shop(page); });

test('PS-S01-TC-001 - Fresh shop has empty cart, zero totals, 250 coins and MENU', { tag: '@smoke' }, async ({ page }) => {
  await coins(page, 250); await expect(page.getByTestId('header-cart-count')).toHaveText('0');
  await expect(page.getByTestId('cart-items-container')).toContainText('Cart is empty.');
  await totals(page, 0); await page.getByTestId('nav-game').click();
  await expect(page.getByTestId('game-state-pill')).toHaveText('MENU');
});

test('PS-S01-TC-002 - All four product names, descriptions, icons, prices and Add actions', async ({ page }) => {
  await expect(page.getByTestId('shop-catalog').locator('[data-testid^="shop-item-"]')).toHaveCount(4);
  for (const product of products) {
    const card = page.getByTestId(`shop-item-${product.id}`);
    for (const value of [product.name, product.description, product.icon, `${product.price} Coins`]) await expect(card).toContainText(value);
    await expect(page.getByTestId(`add-to-cart-${product.id}`)).toBeEnabled();
  }
});

test('PS-S02-TC-001 - Each product independently adds one identified row and notification', async ({ page }) => {
  for (const [index, product] of products.entries()) {
    if (index) { await openStable(page); await shop(page); }
    await test.step(`Add ${product.name} from a fresh page`, async () => {
      await add(page, product.id);
      const row = page.getByTestId(`cart-row-${product.id}`);
      await expect(page.getByTestId('cart-items-container').locator('[data-testid^="cart-row-"]')).toHaveCount(1);
      await expect(row).toContainText(product.name); await expect(row).toContainText(`(${product.price} Coins ea)`);
      await expect(page.getByTestId(`qty-val-${product.id}`)).toHaveText('1');
      await expect(page.getByTestId('header-cart-count')).toHaveText('1');
      await toast(page, `Added "${product.name}" to cart.`);
    });
  }
});

test('PS-S02-TC-002 PS-S04-TC-003 - One of every product produces four rows and 240-Coin total', async ({ page }) => {
  for (const p of products) { await add(page, p.id); await expect(page.getByTestId(`qty-val-${p.id}`)).toHaveText('1'); }
  await expect(page.getByTestId('cart-items-container').locator('[data-testid^="cart-row-"]')).toHaveCount(4);
  await expect(page.getByTestId('header-cart-count')).toHaveText('4'); await totals(page, 240);
});

test('PS-S02-TC-003 - Repeated Undo Add creates one row at quantity three', async ({ page }) => {
  await add(page, 'item_undo', 3);
  await expect(page.getByTestId('cart-row-item_undo')).toHaveCount(1);
  await expect(page.getByTestId('qty-val-item_undo')).toHaveText('3');
  await expect(page.getByTestId('header-cart-count')).toHaveText('3');
});

test('PS-S03-TC-001 - Chrono plus increments quantity and header count', async ({ page }) => {
  await add(page, 'item_time'); await page.getByTestId('qty-inc-item_time').click();
  await expect(page.getByTestId('qty-val-item_time')).toHaveText('2');
  await expect(page.getByTestId('header-cart-count')).toHaveText('2');
});

test('PS-S03-TC-002 - Heart minus decreases two units to one', async ({ page }) => {
  await add(page, 'item_life', 2); await page.getByTestId('qty-dec-item_life').click();
  await expect(page.getByTestId('qty-val-item_life')).toHaveText('1');
  await expect(page.getByTestId('header-cart-count')).toHaveText('1');
});

test('PS-S03-TC-003 - Removing the last unit removes controls without negative quantity', async ({ page }) => {
  await add(page, 'item_undo'); await page.getByTestId('qty-dec-item_undo').click();
  await expect(page.getByTestId('cart-row-item_undo')).toHaveCount(0);
  await expect(page.getByTestId('qty-val-item_undo')).toHaveCount(0);
  await expect(page.getByTestId('qty-dec-item_undo')).toHaveCount(0);
  await expect(page.getByTestId('qty-inc-item_undo')).toHaveCount(0);
  await expect(page.getByTestId('cart-items-container')).toContainText('Cart is empty.');
  await expect(page.getByTestId('header-cart-count')).toHaveText('0'); await totals(page, 0);
});

test('PS-S03-TC-004 - Removing Heart preserves the two Undo units', async ({ page }) => {
  await add(page, 'item_life'); await add(page, 'item_undo', 2);
  await page.getByTestId('qty-dec-item_life').click();
  await expect(page.getByTestId('cart-row-item_life')).toHaveCount(0);
  await expect(page.getByTestId('qty-val-item_undo')).toHaveText('2');
  await expect(page.getByTestId('header-cart-count')).toHaveText('2');
});

test('PS-S04-TC-001 - Mixed quantities calculate the independent 430-Coin subtotal', async ({ page }) => {
  for (const [id, quantity] of [['item_life',2], ['item_undo',3], ['item_boost',1], ['item_time',2]] as [string, number][]) {
    await add(page, id, quantity);
    await expect(page.getByTestId(`cart-row-${id}`)).toContainText(`(${products.find(p=>p.id === id)!.price} Coins ea)`);
  }
  await totals(page, 430);
});

test('PS-S04-TC-002 - Totals recalculate on quantity changes and removal', async ({ page }) => {
  await add(page, 'item_life'); await add(page, 'item_undo'); await totals(page, 100);
  await page.getByTestId('qty-inc-item_life').click(); await totals(page, 160);
  await page.getByTestId('qty-dec-item_life').click(); await page.getByTestId('qty-dec-item_life').click();
  await totals(page, 40);
});

test('PS-S05-TC-001 - Each valid coupon independently applies one fixed discount', async ({ page }) => {
  for (const [index, code] of ['QUEST10', 'SAVE20'].entries()) {
    if (index) { await openStable(page); await shop(page); }
    await add(page, 'item_undo'); await coupon(page, code);
    await expect(page.getByTestId('applied-coupons-list').locator('span')).toHaveCount(1);
    await expect(page.getByTestId('applied-coupons-list')).toContainText(code);
    await totals(page, 40, code === 'QUEST10' ? 10 : 20);
    await toast(page, new RegExp(`Coupon ${code} applied`));
  }
});

test('PS-S05-TC-002 - Unknown coupon is rejected without changing totals', async ({ page }) => {
  await add(page, 'item_life'); await coupon(page, 'QUEST99');
  await toast(page, 'Invalid coupon code: "QUEST99"');
  await expect(page.getByTestId('applied-coupons-list').locator('span')).toHaveCount(0); await totals(page, 60);
});

test('PS-S05-TC-003 - Empty and whitespace coupons do not change the basket', async ({ page }) => {
  await add(page, 'item_undo');
  for (const code of ['', '   ']) { await coupon(page, code); await totals(page, 40); }
  await expect(page.getByTestId('applied-coupons-list').locator('span')).toHaveCount(0);
});

test('PS-S05-TC-004 PS-S05-TC-005 - Normalization accepts padded mixed case and prevents duplicate discounts', async ({ page }) => {
  await add(page, 'item_life'); await coupon(page, '  qUeSt10  ');
  await totals(page, 60, 10); await expect(page.getByTestId('applied-coupons-list')).toContainText('QUEST10');
  await openStable(page); await shop(page); await add(page, 'item_life'); await coupon(page, 'QUEST10');
  for (const code of ['quest10',' QUEST10 ']) { await coupon(page, code); await toast(page, 'Coupon "QUEST10" is already applied!'); }
  await expect(page.getByTestId('applied-coupons-list').locator('span')).toHaveCount(1); await totals(page, 60, 10);
});

test('PS-S05-TC-006 - Distinct coupons combine in either order', async ({ page }) => {
  for (const [index, order] of [['QUEST10','SAVE20'],['SAVE20','QUEST10']].entries()) {
    if (index) { await openStable(page); await shop(page); }
    await add(page, 'item_life'); for (const code of order) await coupon(page, code);
    await expect(page.getByTestId('applied-coupons-list').locator('span')).toHaveCount(2); await totals(page, 60, 30);
  }
});

test('PS-S05-TC-007 - Empty-cart coupons clamp totals and apply to later products', async ({ page }) => {
  await coupon(page, 'QUEST10'); await coupon(page, 'SAVE20'); await totals(page, 0, 30);
  await add(page, 'item_undo'); await totals(page, 40, 30);
});

test('PS-S05-TC-008 - Invalid coupon preserves the existing valid discount', async ({ page }) => {
  await add(page, 'item_life'); await coupon(page, 'QUEST10'); await coupon(page, 'SAVE 20');
  await toast(page, 'Invalid coupon code: "SAVE 20"');
  await expect(page.getByTestId('applied-coupons-list').locator('span')).toHaveCount(1);
  await expect(page.getByTestId('applied-coupons-list')).toContainText('QUEST10'); await totals(page, 60, 10);
});

test('PS-S06-TC-001 - Affordable Heart and Undo checkout spends exactly 100 coins', { tag: '@smoke' }, async ({ page }) => {
  await add(page, 'item_life'); await add(page, 'item_undo'); await page.getByTestId('checkout-btn').click();
  await toast(page, 'Purchase complete! Power-ups activated on your account.'); await coins(page, 150);
});

test('PS-S06-TC-002 - Empty checkout preserves balance and every power-up statistic', async ({ page }) => {
  await page.getByTestId('checkout-btn').click(); await toast(page, 'Your cart is empty!');
  await coins(page, 250); await page.getByTestId('nav-game').click(); await initialStats(page);
  await expect(page.getByTestId('game-state-pill')).toHaveText('MENU');
});

test('PS-S06-TC-003 - Insufficient-balance checkout reports required and available amounts', async ({ page }) => {
  await add(page, 'item_undo', 4); await add(page, 'item_time', 2); await totals(page, 260);
  await page.getByTestId('checkout-btn').click();
  await toast(page, 'Insufficient Quest Coins! Need 260, have 250.'); await coins(page, 250);
});

test('PS-S06-TC-004 - Exact balance checkout succeeds with zero coins', async ({ page }) => {
  await add(page, 'item_time', 5); await totals(page, 250); await coins(page, 250);
  await page.getByTestId('checkout-btn').click(); await coins(page, 0);
  await toast(page, 'Purchase complete! Power-ups activated on your account.');
});

test('PS-S06-TC-005 - Rapid double checkout deducts and grants only once', async ({ page }) => {
  await add(page, 'item_undo'); await page.getByTestId('checkout-btn').dblclick();
  await coins(page, 210); expect(await events(page, 'purchase')).toHaveLength(1);
  await expect(page.getByTestId('telemetry-datalayer-view')).toContainText('purchase');
  await page.getByTestId('nav-game').click(); await expect(page.getByTestId('undo-count')).toHaveText('3');
});

test('PS-S07-TC-001 - Editing cart and coupon never spends coins before checkout', async ({ page }) => {
  await coins(page, 250); await add(page, 'item_life', 2); await coins(page, 250);
  await coupon(page, 'SAVE20'); await coins(page, 250);
  await page.getByTestId('qty-dec-item_life').click(); await coins(page, 250);
  await page.getByTestId('qty-dec-item_life').click(); await coins(page, 250);
});

test('PS-S07-TC-002 - Consecutive discounted purchases share the correct balance', async ({ page }) => {
  await add(page, 'item_life'); await coupon(page, 'QUEST10'); await page.getByTestId('checkout-btn').click(); await coins(page, 200);
  await add(page, 'item_undo'); await coupon(page, 'SAVE20'); await page.getByTestId('checkout-btn').click(); await coins(page, 180);
  await page.getByTestId('nav-game').click(); await shop(page); await coins(page, 180);
});

test('PS-S08-TC-002 - Three purchased Hearts never exceed the three-life cap', async ({ page }) => {
  await add(page, 'item_life', 3); await page.getByTestId('checkout-btn').click();
  await page.getByTestId('nav-game').click(); await lives(page, 3);
});

test('PS-S08-TC-003 - Purchased Undo charges restore a real subsequent move', async ({ page }) => {
  await start(page); await page.getByTestId('btn-pause-game').click(); await shop(page);
  await add(page, 'item_undo'); await page.getByTestId('checkout-btn').click();
  await page.getByTestId('nav-game').click(); await expect(page.getByTestId('undo-count')).toHaveText('3');
  await page.getByTestId('overlay-resume-btn').click();
  const before = await board(page); const oldScore = (await readGame(page)).score;
  // The app's supported deterministic seed produces a valid Down move.
  await page.keyboard.press('ArrowDown'); await expect(page.getByTestId('stat-moves')).toHaveText('1');
  await page.getByTestId('btn-undo-move').click(); expect(await board(page)).toEqual(before);
  await expect(page.getByTestId('stat-score')).toHaveText(String(oldScore));
  await expect(page.getByTestId('undo-count')).toHaveText('2');
});

test('PS-S08-TC-004 - Purchased Undo quantities accumulate across separate checkouts', async ({ page }) => {
  await add(page, 'item_undo', 2); await page.getByTestId('checkout-btn').click();
  await page.getByTestId('nav-game').click(); await expect(page.getByTestId('undo-count')).toHaveText('5');
  await shop(page); await add(page, 'item_undo'); await page.getByTestId('checkout-btn').click();
  await page.getByTestId('nav-game').click(); await expect(page.getByTestId('undo-count')).toHaveText('7'); await coins(page, 130);
});

test('PS-S08-TC-005 - Purchased multiplier doubles the observed merge value', async ({ page }, info) => {
  await start(page); await page.getByTestId('btn-pause-game').click(); await shop(page);
  await add(page, 'item_boost'); await page.getByTestId('checkout-btn').click();
  await page.getByTestId('nav-game').click(); await expect(page.getByTestId('stat-boost')).toHaveText('2x');
  await arrange(page, { grid: mergingBoard });
  await page.getByTestId('overlay-resume-btn').click(); await page.keyboard.press('ArrowLeft');
  expect((await board(page))[0]).toBe(4); await expect(page.getByTestId('stat-score')).toHaveText('8');
  await test.step('Natural-board merge after purchasing Boost, without arranged prerequisites', async () => {
    await openStable(page); await shop(page); await start(page);
    await page.getByTestId('btn-pause-game').click(); await shop(page);
    await add(page,'item_boost'); await page.getByTestId('checkout-btn').click();
    await coins(page,160); await page.getByTestId('nav-game').click();
    await expect(page.getByTestId('stat-boost')).toHaveText('2x');
    await page.getByTestId('overlay-resume-btn').click();
    for (let move=0;move<40;move++) {
      const before=await readGame(page), grid=await board(page);
      const candidates=keys.map((_,d)=>({direction:d,...project(grid,d)})).filter(m=>m.changed);
      expect(candidates.length).toBeGreaterThan(0);
      const selected=candidates.find(m=>m.points>0)||candidates[move%candidates.length];
      await page.keyboard.press(keys[selected.direction]);
      const after=await readGame(page);
      expect(after.score-before.score).toBe(selected.points*2);
      if (selected.points>0) {
        await expect(page.getByTestId('stat-score')).toHaveText(String(after.score));
        for (const value of selected.grid.filter(v=>v>=4)) expect(after.grid).toContain(value);
        await attachJSON(info,'natural-boost-merge',{before,after,key:keys[selected.direction],baseMergePoints:selected.points});
        return;
      }
    }
    throw new Error('Natural merge prerequisite not reached in 40 keyboard moves');
  });
});

test('PS-S08-TC-006 - Two boost products keep the multiplier at 2x', async ({ page }) => {
  await start(page); await page.getByTestId('btn-pause-game').click(); await shop(page);
  await add(page, 'item_boost', 2); await page.getByTestId('checkout-btn').click();
  await coins(page, 70); await page.getByTestId('nav-game').click(); await expect(page.getByTestId('stat-boost')).toHaveText('2x');
});

for (const quantity of [1, 2]) {
  const manualId = quantity === 1 ? 'PS-S08-TC-007' : 'PS-S08-TC-008';
  test(`${manualId} - Chrono quantity ${quantity} adds exact time without resuming`, async ({ page }) => {
    await freezeClock(page); await start(page); await page.getByTestId('btn-pause-game').click(); await shop(page);
    await add(page, 'item_time', quantity); await page.getByTestId('checkout-btn').click(); await page.getByTestId('nav-game').click();
    await expect(page.getByTestId('stat-timer')).toHaveText(`${120 + quantity * 30}s`);
    await page.clock.runFor(3000);
    await expect(page.getByTestId('stat-timer')).toHaveText(`${120 + quantity * 30}s`);
    await expect(page.getByTestId('game-state-pill')).toHaveText('PAUSED');
  });
}

test('PS-S08-TC-009 - Chrono extends the active timer while original callbacks keep running', async ({ page }, info) => {
  await freezeClock(page); await start(page); await page.clock.runFor(2000); await shop(page);
  await add(page, 'item_time'); await page.getByTestId('nav-game').click();
  await expect(page.getByTestId('stat-timer')).toHaveText('118s');
  await shop(page); await page.clock.runFor(1000); await page.getByTestId('checkout-btn').click();
  await page.getByTestId('nav-game').click(); await expect(page.getByTestId('stat-timer')).toHaveText('147s');
  await page.clock.runFor(1000); await expect(page.getByTestId('stat-timer')).toHaveText('146s');
  await expect(page.getByTestId('game-state-pill')).toHaveText('PLAYING');
  const realContext=await realTimeContext(page,info), real=await realContext.newPage();
  try {
    await openStable(real); await shop(real); await start(real); await shop(real);
    await add(real,'item_time'); await real.getByTestId('nav-game').click();
    const before=await timerValue(real), began=Date.now();
    await shop(real); await real.getByTestId('checkout-btn').click(); await real.getByTestId('nav-game').click();
    const after=await timerValue(real), elapsed=(Date.now()-began)/1000;
    expect(Math.abs(after-(before+30-elapsed)),'Thirty-second extension minus real elapsed time, ±1s sampling').toBeLessThanOrEqual(1);
    await coins(real,200); await expect(real.getByTestId('game-state-pill')).toHaveText('PLAYING');
    await attachJSON(info,'real-chrono-extension',{before,after,elapsed});
    await sampleCountdown(real,info,'real-chrono-continuing-countdown');
  } finally { await realContext.close(); }
});

test('PS-S08-TC-011 - MENU purchase grants Undo without starting or changing the board', async ({ page }) => {
  await add(page, 'item_undo'); await page.getByTestId('checkout-btn').click(); await page.getByTestId('nav-game').click();
  await expect(page.getByTestId('game-state-pill')).toHaveText('MENU'); expect(await board(page)).toEqual(Array(16).fill(0));
  await expect(page.getByTestId('undo-count')).toHaveText('3');
});

test('PS-S09-TC-001 - Navigation preserves cart quantities, coupon and totals', async ({ page }) => {
  await add(page, 'item_undo', 2); await coupon(page, 'QUEST10');
  for (let i=0; i<2; i++) { await page.getByTestId('nav-game').click(); await shop(page); }
  await expect(page.getByTestId('qty-val-item_undo')).toHaveText('2');
  await expect(page.getByTestId('header-cart-count')).toHaveText('2');
  await expect(page.getByTestId('applied-coupons-list')).toContainText('QUEST10'); await totals(page, 80, 10);
});

test('PS-S09-TC-002 - Removing all items retains both coupons for later additions', async ({ page }) => {
  await add(page, 'item_life'); await coupon(page, 'QUEST10'); await coupon(page, 'SAVE20');
  await page.getByTestId('qty-dec-item_life').click(); await totals(page, 0, 30);
  await expect(page.getByTestId('applied-coupons-list').locator('span')).toHaveCount(2);
  await add(page, 'item_undo'); await totals(page, 40, 30);
});

test('PS-S09-TC-003 - Successful checkout clears items and coupons before the next basket', async ({ page }) => {
  await add(page, 'item_undo'); await coupon(page, 'QUEST10'); await totals(page, 40, 10);
  await page.getByTestId('checkout-btn').click(); await totals(page, 0);
  await expect(page.getByTestId('header-cart-count')).toHaveText('0');
  await expect(page.getByTestId('applied-coupons-list').locator('span')).toHaveCount(0);
  await expect(page.getByTestId('cart-items-container')).toContainText('Cart is empty.');
  await page.getByTestId('nav-game').click(); await shop(page); await add(page, 'item_undo'); await totals(page, 40);
});

test('PS-S09-TC-004 - Failed checkout preserves purchase state until correction succeeds', async ({ page }) => {
  await add(page, 'item_life', 4); await add(page, 'item_undo', 2);
  await coupon(page, 'QUEST10'); await coupon(page, 'SAVE20'); await totals(page, 320, 30);
  await page.getByTestId('checkout-btn').click(); await toast(page, 'Insufficient Quest Coins! Need 290, have 250.');
  await expect(page.getByTestId('qty-val-item_life')).toHaveText('4'); await expect(page.getByTestId('qty-val-item_undo')).toHaveText('2');
  await expect(page.getByTestId('applied-coupons-list').locator('span')).toHaveCount(2); await coins(page, 250);
  await page.getByTestId('nav-game').click(); await initialStats(page); await shop(page);
  await page.getByTestId('qty-dec-item_life').click(); await totals(page, 260, 30);
  await page.getByTestId('checkout-btn').click(); await coins(page, 20);
  await toast(page, 'Purchase complete! Power-ups activated on your account.');
});

test('PS-S10-TC-001 - Each Add records accurate product data in visible telemetry', async ({ page }) => {
  await page.getByTestId('clear-telemetry-btn').click(); await add(page, 'item_undo', 2);
  const recorded = await events(page, 'add_to_cart'); expect(recorded).toHaveLength(2);
  for (const event of recorded) expect(event).toMatchObject({ item_id: 'item_undo', item_name: 'Time-Rewind Undo (x2)', price: 40, quantity: 1, build: 'Build 1.0 (Stable)' });
  await expect(page.getByTestId('telemetry-datalayer-view')).toContainText('add_to_cart');
});

test('PS-S10-TC-002 - Discounted mixed purchase records one complete accurate payload', async ({ page }) => {
  await add(page, 'item_undo', 2); await add(page, 'item_time'); await coupon(page, 'QUEST10'); await coupon(page, 'SAVE20');
  await page.getByTestId('clear-telemetry-btn').click(); await page.getByTestId('checkout-btn').click();
  const recorded = await events(page, 'purchase'); expect(recorded).toHaveLength(1);
  expect(recorded[0]).toMatchObject({ value: 100, currency: 'QUEST_COINS', items: [{id:'item_undo',qty:2},{id:'item_time',qty:1}], build:'Build 1.0 (Stable)',user_role:'QA_TRAINEE' });
  expect(recorded[0].transaction_id).toEqual(expect.stringMatching(/^TXN_\d+$/));
  expect(recorded[0].timestamp).toEqual(expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/));
  await expect(page.getByTestId('telemetry-datalayer-view')).toContainText('purchase');
});

test('PS-S10-TC-003 - Separate purchases have distinct nonempty transaction IDs', async ({ page }) => {
  for (let i=0; i<2; i++) { await add(page, 'item_undo'); await page.getByTestId('checkout-btn').click(); }
  const recorded = await events(page, 'purchase'); expect(recorded).toHaveLength(2);
  for (const event of recorded) expect(event.transaction_id).toEqual(expect.stringMatching(/^TXN_\d+$/));
  expect(recorded[0].transaction_id).not.toBe(recorded[1].transaction_id);
  await expect(page.getByTestId('telemetry-datalayer-view')).toContainText(String(recorded[1].transaction_id));
});

test('PS-S10-TC-004 - Rejected empty and unaffordable checkouts create no purchase event', async ({ page }) => {
  for (const mode of ['empty', 'unaffordable']) {
    if (mode === 'unaffordable') { await openStable(page); await shop(page); await add(page,'item_undo',4); await add(page,'item_time',2); }
    await page.getByTestId('clear-telemetry-btn').click(); await page.getByTestId('checkout-btn').click();
    expect(await events(page, 'purchase')).toHaveLength(0);
    await expect(page.getByTestId('telemetry-datalayer-view')).not.toContainText('purchase');
  }
});

test('PS-S11-TC-001 - Quantity fifty stays accurate and unaffordable checkout preserves it', async ({ page }) => {
  await add(page, 'item_undo'); for (let i=0; i<49; i++) await page.getByTestId('qty-inc-item_undo').click();
  await expect(page.getByTestId('qty-val-item_undo')).toHaveText('50'); await expect(page.getByTestId('header-cart-count')).toHaveText('50');
  await totals(page, 2000); await page.getByTestId('checkout-btn').click(); await toast(page, 'Insufficient Quest Coins! Need 2000, have 250.');
  await expect(page.getByTestId('qty-val-item_undo')).toHaveText('50'); await totals(page, 2000); await coins(page, 250);
});

test('PS-S11-TC-002 - Lowest discounted nonempty basket costs ten coins and activates Undo', async ({ page }) => {
  await add(page, 'item_undo'); await coupon(page, 'QUEST10'); await coupon(page, 'SAVE20'); await totals(page, 40, 30);
  await page.getByTestId('checkout-btn').click(); await coins(page, 240); await page.getByTestId('nav-game').click();
  await expect(page.getByTestId('undo-count')).toHaveText('3');
});

test('PS-S11-TC-003 - Long and markup coupon inputs are rejected without applying discounts', async ({ page }) => {
  await add(page, 'item_life');
  for (const code of ['A'.repeat(1000), '<b>QUEST10</b>']) {
    await coupon(page, code); await toast(page, /Invalid coupon code:/);
    await totals(page, 60); await expect(page.getByTestId('applied-coupons-list').locator('span')).toHaveCount(0);
  }
  expect(await page.getByTestId('toast-container').locator('b').count(),
    'T3-NEW-01: rejected coupon markup must not create HTML in the notification').toBe(0);
  await page.getByTestId('qty-inc-item_life').click(); await totals(page, 120);
});

test('PS-S12-TC-009 - Coupon typing and editing never triggers active game movements', async ({ page }) => {
  await start(page); const before = await board(page); await shop(page);
  await page.getByTestId('coupon-input').pressSequentially('wasd WASD');
  await page.getByTestId('coupon-input').press('ArrowLeft'); await page.getByTestId('coupon-input').press('ArrowRight');
  await page.getByTestId('nav-game').click(); expect(await board(page)).toEqual(before);
  await expect(page.getByTestId('stat-moves')).toHaveText('0');
});

test('PS-S12-TC-006 - Supported Spanish shop labels preserve cart state and restore English', async ({ page }) => {
  await add(page, 'item_undo'); await coupon(page, 'QUEST10');
  await page.getByTestId('lang-toggle-btn').click();
  for (const label of ['Tienda de Mejoras QuestLab','Tu Carrito de Pruebas','Código Promocional','Aplicar','Completar Compra de Prueba'])
    await expect(page.getByTestId('view-shop').getByText(label, { exact: true })).toBeVisible();
  await expect(page.getByTestId('view-shop')).not.toContainText('shop.checkout.btn_label');
  expect(await page.getByTestId('checkout-btn').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await expect(page.getByTestId('qty-val-item_undo')).toHaveText('1');
  await expect(page.getByTestId('applied-coupons-list')).toContainText('QUEST10'); await totals(page, 40, 10);
  await page.getByTestId('lang-toggle-btn').click();
  for (const label of ['QuestLab Power-Up Store','Your Test Cart','Promo / Coupon Code','Apply','Complete Test Purchase'])
    await expect(page.getByTestId('view-shop').getByText(label, { exact: true })).toBeVisible();
  await totals(page, 40, 10);
});

test('PS-S12-TC-007 - Shop notifications identify invalid coupons, success and insufficient balance', async ({ page }) => {
  await coupon(page, 'BADCODE'); await toast(page, 'Invalid coupon code: "BADCODE"');
  await coupon(page, 'QUEST10'); await toast(page, 'Coupon QUEST10 applied (-10 Coins)!');
  await add(page, 'item_undo', 7); await page.getByTestId('checkout-btn').click();
  await toast(page, 'Insufficient Quest Coins! Need 270, have 250.'); await totals(page, 280, 10);
});
