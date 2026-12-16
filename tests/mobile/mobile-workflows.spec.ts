import { test, expect } from '@playwright/test';
import { openStable, coins, totals, toast } from '../../helpers/questlab.helpers';
import { capture, withinWidth } from './mobile.helpers';

test('Mobile integration - native taps navigate Grid Arena, Power Shop checkout and horizontally readable Leaderboard',
  { tag: '@mobile' }, async ({ page }, info) => {
    await openStable(page);
    await page.getByTestId('overlay-start-btn').tap();
    await page.getByTestId('btn-pause-game').tap();
    await expect(page.getByTestId('game-state-pill')).toHaveText('PAUSED');
    await page.getByTestId('nav-shop').tap();
    await page.getByTestId('add-to-cart-item_undo').tap();
    await totals(page, 40);
    await page.getByTestId('checkout-btn').tap();
    await toast(page, 'Purchase complete! Power-ups activated on your account.');
    await coins(page, 210);
    await totals(page, 0);
    await expect(page.getByTestId('header-cart-count')).toHaveText('0');
    await capture(page, info, 'mobile-checkout');
    await page.getByTestId('nav-game').tap();
    await expect(page.getByTestId('undo-count')).toHaveText('3');
    await expect(page.getByTestId('game-state-pill')).toHaveText('PAUSED');
    await page.getByTestId('overlay-resume-btn').tap();
    await expect(page.getByTestId('game-state-pill')).toHaveText('PLAYING');
    await page.getByTestId('nav-leaderboard').tap();
    await expect(page.getByTestId('view-leaderboard')).toBeVisible();
    const table = page.getByTestId('leaderboard-table');
    await expect(table.locator('tbody tr')).toHaveCount(4);
    const scroller = table.locator('..');
    await withinWidth(scroller, page.viewportSize()!.width);
    for (const heading of ['Rank','Player','Score','Build','Timestamp']) {
      await expect(table.getByRole('columnheader', { name: heading, exact: true })).toBeVisible();
    }
    // The original table intentionally provides local horizontal scrolling.
    // Verify each edge can be reached; do not claim a native horizontal swipe.
    await scroller.evaluate(el => { el.scrollLeft = 0; });
    const first = await table.getByRole('columnheader', { name: 'Rank', exact: true }).boundingBox();
    const viewport = await scroller.boundingBox();
    expect(first!.x).toBeGreaterThanOrEqual(viewport!.x - 1);
    await scroller.evaluate(el => { el.scrollLeft = el.scrollWidth; });
    const last = await table.getByRole('columnheader', { name: 'Timestamp', exact: true }).boundingBox();
    expect(last!.x + last!.width).toBeLessThanOrEqual(viewport!.x + viewport!.width + 1);
    await capture(page, info, 'mobile-leaderboard');
  });
