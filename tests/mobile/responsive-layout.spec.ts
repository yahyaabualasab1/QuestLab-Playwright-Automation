import { test, expect } from '@playwright/test';
import { arrange, products, totals, coins } from '../../helpers/questlab.helpers';
import { capture, freshResponsive, geometry, withinWidth } from './mobile.helpers';

test('GA-S19-TC-002 GA-S19-TC-003 - tablet and phone widths keep the square board, controls and navigation usable',
  { tag: '@mobile' }, async ({ page }, info) => {
    for (const width of [768, 375, 320]) {
      await test.step(`Grid Arena at ${width}px`, async () => {
        await freshResponsive(page, width);
        const dimensions = await page.evaluate(() => {
          const board = document.querySelector('#grid-wrapper')!.getBoundingClientRect();
          return { viewport: innerWidth, scroll: document.documentElement.scrollWidth,
            client: document.documentElement.clientWidth, visualWidth: visualViewport?.width,
            visualScale: visualViewport?.scale, board: { width: board.width, height: board.height } };
        });
        await info.attach(`grid-geometry-${width}px`, {
          body: Buffer.from(JSON.stringify({ requestedWidth: width, ...dimensions })), contentType: 'application/json',
        });
        await capture(page, info, `grid-${width}px`);
        expect(dimensions.viewport).toBe(width);
        expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
        const wrapper = page.locator('#grid-wrapper');
        await withinWidth(wrapper, width);
        const r = await geometry(wrapper);
        expect(Math.abs(r.width - r.height)).toBeLessThanOrEqual(1);
        const cells = page.getByTestId('game-grid').locator('[data-value]');
        await expect(cells).toHaveCount(16);
        for (const cell of await cells.all()) await withinWidth(cell, width);
        for (const id of ['stat-score','stat-timer','stat-moves','stat-lives','stat-boost',
          'btn-new-game','btn-pause-game','btn-undo-move','dpad-up','dpad-left','dpad-down','dpad-right']) {
          await withinWidth(page.getByTestId(id), width);
        }
        await page.getByTestId('overlay-start-btn').tap();
        await page.getByTestId('btn-pause-game').tap();
        await expect(page.getByTestId('game-state-pill')).toHaveText('PAUSED');
        await page.getByTestId('overlay-resume-btn').tap();
        await expect(page.getByTestId('game-state-pill')).toHaveText('PLAYING');
        for (const [nav, view] of [['shop','shop'],['leaderboard','leaderboard'],['game','game']]) {
          await withinWidth(page.getByTestId(`nav-${nav}`), width);
          await page.getByTestId(`nav-${nav}`).tap();
          await expect(page.getByTestId(`view-${view}`)).toBeVisible();
        }
      });
    }
  });

test('GA-S03-TC-004 GA-S19-TC-004 - large tile text remains inside its cell at supported responsive widths',
  { tag: '@mobile' }, async ({ page }, info) => {
    const measurements: unknown[] = [];
    for (const width of [1280, 768, 375, 320]) {
      await freshResponsive(page, width);
      await page.getByTestId('overlay-start-btn').tap();
      await arrange(page, { grid: [2,4,8,16,32,64,128,256,512,1024,2048,4096,8192,0,0,0] });
      const tiles = await page.getByTestId('game-grid').locator('[data-value]:not([data-value="0"])').evaluateAll(cells =>
        cells.map(cell => {
          const box = cell.getBoundingClientRect();
          const range = document.createRange(); range.selectNodeContents(cell);
          const text = range.getBoundingClientRect();
          return { value: cell.textContent?.trim(), cell: { left: box.left, right: box.right,
            top: box.top, bottom: box.bottom }, text: { left: text.left, right: text.right,
            top: text.top, bottom: text.bottom }, fontSize: getComputedStyle(cell).fontSize };
        }));
      measurements.push({ width, tiles });
      await capture(page, info, `tile-readability-${width}px`);
      for (const tile of tiles) {
        expect.soft(tile.text.left, `${width}px tile ${tile.value}: text left inside cell`).toBeGreaterThanOrEqual(tile.cell.left - 1);
        expect.soft(tile.text.right, `${width}px tile ${tile.value}: text right inside cell`).toBeLessThanOrEqual(tile.cell.right + 1);
        expect.soft(tile.text.top, `${width}px tile ${tile.value}: text top inside cell`).toBeGreaterThanOrEqual(tile.cell.top - 1);
        expect.soft(tile.text.bottom, `${width}px tile ${tile.value}: text bottom inside cell`).toBeLessThanOrEqual(tile.cell.bottom + 1);
      }
    }
    await info.attach('tile-text-geometry', { body: Buffer.from(JSON.stringify(measurements)), contentType: 'application/json' });
  });

test('PS-S12-TC-002 - BUG-05 shop content and header controls remain readable and operable at 768, 375 and 320px',
  { tag: '@mobile' }, async ({ page }, info) => {
    const measurements: unknown[] = [];
    for (const width of [768, 375, 320]) {
      await test.step(`Power Shop operations and geometry at ${width}px`, async () => {
        await freshResponsive(page, width);
        await page.getByTestId('nav-shop').tap();
        if (width === 320) {
          // Capture the real viewport before cart notifications obscure the
          // header. Full-page captures can include off-screen overflow.
          const path = info.outputPath('BUG-05-header-320px.png');
          await page.screenshot({ path });
          await info.attach('BUG-05-header-320px', { path, contentType: 'image/png' });
        }
        for (const product of products) {
          await page.getByTestId(`add-to-cart-${product.id}`).tap();
          await expect(page.getByTestId(`qty-val-${product.id}`)).toHaveText('1');
          await withinWidth(page.getByTestId(`shop-item-${product.id}`), width);
          await withinWidth(page.getByTestId(`cart-row-${product.id}`), width);
        }
        await page.getByTestId('qty-inc-item_undo').tap();
        await expect(page.getByTestId('qty-val-item_undo')).toHaveText('2');
        await page.getByTestId('qty-dec-item_undo').tap();
        await expect(page.getByTestId('qty-val-item_undo')).toHaveText('1');
        for (const code of ['QUEST10','SAVE20']) {
          await page.getByTestId('coupon-input').fill(code);
          await page.getByTestId('apply-coupon-btn').tap();
        }
        await totals(page, 240, 30, 210);
        await coins(page, 250);
        await expect(page.getByTestId('applied-coupons-list').locator('span')).toHaveCount(2);
        await page.getByTestId('checkout-btn').scrollIntoViewIfNeeded();
        await expect(page.getByTestId('checkout-btn')).toBeInViewport();
        await withinWidth(page.getByTestId('checkout-btn'), width);
        for (const id of ['coupon-input','apply-coupon-btn','cart-subtotal','cart-total']) {
          await withinWidth(page.getByTestId(id), width);
        }
        await page.evaluate(() => scrollTo(0, 0));
        for (const id of ['nav-game','nav-shop','nav-leaderboard','user-coins-badge','lang-toggle-btn','auth-btn','qa-instructor-btn']) {
          const r = await geometry(page.getByTestId(id));
          measurements.push({ viewportWidth: width, id, ...r });
          expect.soft(r.x, `${width}px ${id} left edge`).toBeGreaterThanOrEqual(-1);
          expect.soft(r.right, `Workbook BUG-05: ${width}px ${id} must fit inside viewport`).toBeLessThanOrEqual(width + 1);
        }
        await capture(page, info, `shop-${width}px`);
      });
    }
    await info.attach('responsive-header-geometry', { body: Buffer.from(JSON.stringify(measurements)), contentType: 'application/json' });
  });
