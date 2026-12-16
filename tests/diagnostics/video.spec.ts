import { test, expect } from '@playwright/test';
import { openStable, shop, add, totals, coins, toast } from '../../helpers/questlab.helpers';

// Only this diagnostic file retains video for successful tests. The global
// retain-on-failure policy and fixture-managed context teardown are preserved.
test.use({ video: { mode: 'on', size: { width: 1280, height: 720 } } });

test('Diagnostics - retain a successful Power Shop purchase video with cart and balance checkpoints',
  { tag: '@diagnostics' }, async ({ page }, testInfo) => {
    await openStable(page);
    expect(page.video(), 'This scoped workflow must have video recording enabled').not.toBeNull();
    await shop(page);

    await test.step('Capture the 40-Coin Undo cart before checkout', async () => {
      await coins(page, 250);
      await add(page, 'item_undo');
      await totals(page, 40);
      await expect(page.getByTestId('qty-val-item_undo')).toHaveText('1');
      const path = testInfo.outputPath('shop-cart-before-checkout.png');
      await page.screenshot({ path, fullPage: true });
      await testInfo.attach('Power Shop cart before checkout', { path, contentType: 'image/png' });
    });

    await test.step('Purchase through the UI and capture the updated balance', async () => {
      await page.getByTestId('checkout-btn').click();
      await toast(page, 'Purchase complete! Power-ups activated on your account.');
      await coins(page, 210);
      await totals(page, 0);
      await expect(page.getByTestId('header-cart-count')).toHaveText('0');
      await expect(page.getByTestId('cart-row-item_undo')).toHaveCount(0);
      const path = testInfo.outputPath('shop-purchase-success.png');
      await page.screenshot({ path, fullPage: true });
      await testInfo.attach('Power Shop purchase complete - 210 Coins', { path, contentType: 'image/png' });
      await page.getByTestId('nav-game').click();
      await expect(page.getByTestId('undo-count')).toHaveText('3');
    });
  });
