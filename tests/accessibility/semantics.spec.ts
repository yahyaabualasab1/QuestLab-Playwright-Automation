import { test, expect } from '@playwright/test';
import { openStable, start, freezeClock, shop, add, products } from '../../helpers/questlab.helpers';
import { capture, attachJSON, keyboardTo, productAccessibility, textContrast } from './a11y.helpers';

test('GA-S20-TC-005 - BUG-04 overlays must manage focus, expose dialogs and announce game state',
  { tag: '@a11y' }, async ({ page }, info) => {
    await openStable(page); await freezeClock(page); await start(page);
    await keyboardTo(page,page.getByTestId('btn-pause-game')); await page.keyboard.press('Enter');
    const observations=[];
    for(const state of ['paused','gameover']) {
      if(state==='gameover') {
        await page.getByTestId('overlay-resume-btn').click(); await page.clock.runFor(120_000);
      }
      const overlay=page.getByTestId(`overlay-${state}`);
      await expect(overlay).toBeVisible();
      const entered=await overlay.evaluate(el=>el.contains(document.activeElement));
      const role=await overlay.getAttribute('role');
      const focused=[];
      for(let i=0;i<12;i++) {
        await page.keyboard.press('Tab');
        focused.push(await overlay.evaluate(el=>({inside:el.contains(document.activeElement),
          id:document.activeElement?.getAttribute('data-testid')||document.activeElement?.tagName})));
      }
      observations.push({state,entered,role,focused});
      await capture(page,info,`BUG-04-${state}`);
      expect.soft(entered,`BUG-04 ${state}: opening the overlay must move focus inside`).toBe(true);
      expect.soft(role,`BUG-04 ${state}: overlay must expose dialog semantics`).toBe('dialog');
      expect.soft(focused.every(f=>f.inside),`BUG-04 ${state}: Tab focus must stay inside the overlay`).toBe(true);
    }
    const boardRole=await page.getByTestId('game-grid').getAttribute('role');
    expect.soft(boardRole,'BUG-04: board must expose an accessible grid role').toBe('grid');
    await expect.soft(page.getByTestId('game-grid'),'BUG-04: board must have an accessible name').toHaveAccessibleName(/\S/,{timeout:1000});
    for(const id of ['stat-score','stat-lives','game-state-pill']) {
      const announced=await page.getByTestId(id).evaluate(el=>!!el.closest('[aria-live="polite"],[aria-live="assertive"],[role="status"],[role="alert"]'));
      expect.soft(announced,`BUG-04: ${id} updates need announcement semantics`).toBe(true);
    }
    await attachJSON(info,'BUG-04-focus-and-semantics',observations);
    await info.attach('BUG-04-accessibility-tree',{body:Buffer.from(await page.locator('body').ariaSnapshot()),contentType:'text/plain'});
  });

test('PS-S12-TC-005 - BUG-06 computed action names or named groups must identify their product after reload',
  { tag: '@a11y' }, async ({ page }, info) => {
    const observations=[];
    for(const pass of ['initial','reload']) {
      await openStable(page); await shop(page); await add(page,'item_life'); await add(page,'item_undo');
      for(const product of products) await expect(page.getByTestId(`shop-item-${product.id}`).getByRole('img',{name:product.name,exact:true})).toHaveCount(1);
      const controls=products.map(p=>({id:`add-to-cart-${p.id}`,product:p.name}));
      for(const product of products.slice(0,2)) for(const action of ['inc','dec']) controls.push({id:`qty-${action}-${product.id}`,product:product.name});
      const nodes=await productAccessibility(page,controls);
      observations.push({pass,nodes});
      await capture(page,info,`BUG-06-${pass}`);
      for(const node of nodes) {
        expect.soft(node.name.includes(node.product)||node.groups.some(g=>g.name.includes(node.product)),
          `BUG-06 ${pass}: ${node.id} computed name or named group must identify ${node.product}`).toBe(true);
      }
      await expect.soft(page.getByTestId('coupon-input'),'Coupon input needs a meaningful associated label').toHaveAccessibleName(/coupon|promo/i,{timeout:1000});
      await info.attach(`BUG-06-tree-${pass}`,{body:Buffer.from(await page.getByTestId('view-shop').ariaSnapshot()),contentType:'text/plain'});
    }
    await attachJSON(info,'BUG-06-computed-accessibility-nodes',observations);
  });

test('Accessibility contrast - selected active shop text meets size-appropriate WCAG contrast thresholds',
  { tag: '@a11y' }, async ({ page }, info) => {
    await openStable(page); await shop(page); await add(page,'item_undo');
    const samples=[];
    for(const locator of [page.getByTestId('shop-item-item_undo').locator('h4'),
      page.getByTestId('shop-item-item_undo').locator('p'),page.getByTestId('add-to-cart-item_undo'),
      page.getByTestId('cart-total'),page.getByTestId('checkout-btn')]) {
      const sample=await textContrast(locator); samples.push(sample);
      expect.soft(sample.ratio,`${sample.text}: contrast must be at least ${sample.threshold}:1`).toBeGreaterThanOrEqual(sample.threshold);
    }
    await attachJSON(info,'selected-text-contrast',samples);
    await capture(page,info,'shop-text-contrast');
  });
