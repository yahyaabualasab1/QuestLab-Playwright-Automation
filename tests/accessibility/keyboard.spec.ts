import { test, expect } from '@playwright/test';
import { openStable, start, arrange, mergingBoard, coins, totals, toast, add, shop, freezeClock } from '../../helpers/questlab.helpers';
import { keyboardTo, tabAudit, capture, attachJSON } from './a11y.helpers';

// These workbook cases do not require a seeded game. Closing the setup drawer
// can strand document focus in installed WebKit; preserve that observation in
// the remaining-coverage report instead of introducing it as a prerequisite.
test.beforeEach(async ({ page }) => openStable(page, { deterministic: false }));

test('GA-S20-TC-001 - Grid Arena visible enabled controls are reachable in both Tab directions',
  { tag: '@a11y' }, async ({ page }, info) => {
    for (const reverse of [false,true]) {
      const audit = await tabAudit(page, reverse);
      await attachJSON(info, reverse ? 'reverse-tab-order' : 'forward-tab-order', audit);
      for (const control of audit.expected) expect(audit.samples.map(s=>s.key)).toContain(control.key);
      const order = audit.samples.filter(s=>audit.expected.some(e=>e.key===s.key)).map(s=>s.key);
      const indices = order.map(key=>audit.expected.findIndex(e=>e.key===key));
      for (let i=1;i<indices.length;i++) {
        const expected = (indices[i-1] + (reverse ? -1 : 1) + audit.expected.length) % audit.expected.length;
        expect(indices[i], 'Tab order follows source order with one cycle wrap').toBe(expected);
      }
    }
  });

test('GA-S20-TC-002 - keyboard-focused game controls expose focus indicator styles',
  { tag: '@a11y' }, async ({ page }, info) => {
    const audit = await tabAudit(page);
    await attachJSON(info, 'game-focus-styles', audit);
    for (const control of audit.expected) {
      const focused = audit.samples.find(s=>s.key===control.key)!;
      expect(focused, control.key).toBeTruthy();
      expect(focused.focusVisible, control.key).toBe(true);
      expect(focused.outline !== 'none' && focused.outlineWidth > 0 ||
        focused.shadow !== control.shadow || focused.border !== control.border,
      `${control.key}: outline, shadow or border changes on keyboard focus`).toBe(true);
    }
    await keyboardTo(page,page.getByTestId('dpad-left'));
    await capture(page,info,'grid-keyboard-focus');
  });

test('GA-S20-TC-003 - game controls have meaningful computed names and page landmarks expose semantics',
  { tag: '@a11y' }, async ({ page }, info) => {
    await expect(page.getByRole('navigation',{name:'Main Navigation'})).toBeVisible();
    await expect(page.getByRole('main')).toBeVisible();
    for(const [id,name] of [['btn-new-game','New Game'],['btn-pause-game','Pause'],['btn-undo-move','Undo'],
      ['overlay-start-btn','Start Quest Session'],['dpad-up','Move Up'],['dpad-left','Move Left'],
      ['dpad-down','Move Down'],['dpad-right','Move Right']]) {
      await expect(page.getByTestId(id)).toHaveAccessibleName(new RegExp(name));
    }
    await info.attach('game-accessibility-tree',{body:Buffer.from(await page.getByTestId('view-game').ariaSnapshot()),contentType:'text/plain'});
  });

test('GA-S20-TC-004 - Tab plus Enter or Space operates Pause, Resume and directional control',
  { tag: '@a11y' }, async ({ page }, info) => {
    await start(page); await arrange(page,{grid:mergingBoard,score:0,moves:0});
    await keyboardTo(page,page.getByTestId('btn-pause-game')); await page.keyboard.press('Enter');
    await expect(page.getByTestId('game-state-pill')).toHaveText('PAUSED');
    await keyboardTo(page,page.getByTestId('overlay-resume-btn')); await page.keyboard.press('Space');
    await expect(page.getByTestId('game-state-pill')).toHaveText('PLAYING');
    await keyboardTo(page,page.getByTestId('dpad-left')); await page.keyboard.press('Enter');
    await expect(page.getByTestId('stat-moves')).toHaveText('1');
    await expect(page.getByTestId('stat-score')).toHaveText('4');
    await capture(page,info,'keyboard-game-controls');
  });

test('PS-S12-TC-003 - all purchase actions work through Tab, Shift+Tab, Enter and Space',
  { tag: '@a11y' }, async ({ page }, info) => {
    await keyboardTo(page,page.getByTestId('nav-shop')); await page.keyboard.press('Enter');
    await keyboardTo(page,page.getByTestId('add-to-cart-item_undo')); await page.keyboard.press('Enter');
    await keyboardTo(page,page.getByTestId('qty-inc-item_undo')); await page.keyboard.press('Space');
    await expect(page.getByTestId('qty-val-item_undo')).toHaveText('2');
    await keyboardTo(page,page.getByTestId('qty-dec-item_undo'),true); await page.keyboard.press('Enter');
    await expect(page.getByTestId('qty-val-item_undo')).toHaveText('1');
    await keyboardTo(page,page.getByTestId('coupon-input')); await page.keyboard.type('QUEST10');
    await keyboardTo(page,page.getByTestId('apply-coupon-btn')); await page.keyboard.press('Enter');
    await totals(page,40,10,30);
    await keyboardTo(page,page.getByTestId('checkout-btn')); await page.keyboard.press('Space');
    await coins(page,220); await totals(page,0);
    await toast(page,'Purchase complete! Power-ups activated on your account.');
    await capture(page,info,'keyboard-checkout');
  });

test('PS-S12-TC-004 - forward and reverse shop traversal exposes focus indicators on every action type',
  { tag: '@a11y' }, async ({ page }, info) => {
    await shop(page); await add(page,'item_undo');
    const required=['add-to-cart-item_life','add-to-cart-item_undo','add-to-cart-item_boost','add-to-cart-item_time',
      'qty-dec-item_undo','qty-inc-item_undo','coupon-input','apply-coupon-btn','checkout-btn'];
    for(const reverse of [false,true]) {
      const audit=await tabAudit(page,reverse);
      await attachJSON(info,reverse?'shop-reverse-focus':'shop-forward-focus',audit);
      for(const key of required) {
        const sample=audit.samples.find(s=>s.key===key)!; const original=audit.expected.find(e=>e.key===key)!;
        expect(sample,key).toBeTruthy();
        expect(sample.focusVisible,key).toBe(true);
        expect(sample.outline!=='none'&&sample.outlineWidth>0||sample.border!==original.border||sample.shadow!==original.shadow,
          `${key}: visible focus style`).toBe(true);
      }
    }
    await keyboardTo(page,page.getByTestId('coupon-input'));
    await capture(page,info,'shop-keyboard-focus');
  });

test('GA-S20-TC-005 - Game Over Submit Score and Play Again remain reachable with Tab',
  { tag: '@a11y' }, async ({ page }, info) => {
    await freezeClock(page); await start(page); await page.clock.runFor(120_000);
    await expect(page.getByTestId('overlay-gameover')).toBeVisible();
    for(const id of ['btn-submit-score','btn-play-again']) {
      await keyboardTo(page,page.getByTestId(id)); await expect(page.getByTestId(id)).toBeFocused();
    }
    await capture(page,info,'gameover-reachable-actions');
  });
