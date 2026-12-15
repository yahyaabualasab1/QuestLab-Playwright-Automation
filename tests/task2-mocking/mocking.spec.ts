import { test, expect, type Page } from '@playwright/test';

const fontsUrl = 'https://fonts.googleapis.com/**';
// This replaces a real stylesheet request, not a QuestLab API endpoint.
const mockFontCss = 'body { font-family: monospace !important; }';

async function expectTrainingNavigation(page: Page) {
  await expect(page).toHaveTitle(/QuestLab/);
  for (const tab of ['game', 'shop', 'leaderboard']) {
    await page.getByTestId(`nav-${tab}`).click();
    await expect(page.getByTestId(`view-${tab}`)).toBeVisible();
    for (const other of ['game', 'shop', 'leaderboard'].filter(value => value !== tab)) {
      await expect(page.getByTestId(`view-${other}`)).toBeHidden();
    }
  }
  await expect(page.getByTestId('leaderboard-tbody').locator('tr')).toHaveCount(4);
}

test.describe('QuestLab real resource response mocking', { tag: '@mock' }, () => {
  test('TC01 - Fulfill the Google Fonts stylesheet and render the supplied CSS', async ({ page }) => {
    await page.route(fontsUrl, route => route.fulfill({
      status: 200, contentType: 'text/css', body: mockFontCss,
    }));

    await test.step('Verify the real stylesheet request receives the mocked response', async () => {
      const fontResponse = page.waitForResponse(response =>
        response.url().startsWith('https://fonts.googleapis.com/'));
      const application = await page.goto('/');
      expect(application?.status()).toBe(200);
      const response = await fontResponse;
      expect(response.status()).toBe(200);
      expect(await response.text()).toBe(mockFontCss);
      await expect(page.getByTestId('view-game')).toHaveCSS('font-family', 'monospace');
    });

    await test.step('Check all three QuestLab sections remain functional', async () => {
      await expectTrainingNavigation(page);
    });
  });

  test('TC02 - Fetch and patch HTML leaderboard seed data, then restore the original response', async ({ page, baseURL }) => {
    const originalSeed = "player: 'Sarah_SDET', score: 1480";
    const mockedSeed = "player: 'Mocked_Response_Player', score: 9001";

    await page.route(baseURL!, async route => {
      const original = await route.fetch();
      expect(original.status()).toBe(200);
      const body = await original.text();
      expect(body.split(originalSeed)).toHaveLength(2);
      await route.fulfill({ response: original, body: body.replace(originalSeed, mockedSeed) });
    });

    await test.step('Observe modified document data in the real leaderboard UI', async () => {
      const response = await page.goto('/');
      expect(response?.status()).toBe(200);
      await page.getByTestId('nav-leaderboard').click();
      const rows = page.getByTestId('leaderboard-tbody').locator('tr');
      await expect(rows).toHaveCount(4);
      await expect(rows.first()).toContainText('Mocked_Response_Player');
      await expect(rows.first().locator('td').nth(2)).toHaveText('9001');
      await expect(page.getByTestId('leaderboard-tbody')).not.toContainText('Sarah_SDET');
      await page.getByTestId('toggle-raw-api-btn').click();
      const simulatedData = JSON.parse(await page.getByTestId('raw-api-json').innerText());
      expect(simulatedData.records[0]).toMatchObject({ player: 'Mocked_Response_Player', score: 9001 });
      expect(simulatedData.count).toBe(4);
    });

    await test.step('Remove the mock and recover the original in-memory seed', async () => {
      await page.unroute(baseURL!);
      const response = await page.reload();
      expect(response?.status()).toBe(200);
      await page.getByTestId('nav-leaderboard').click();
      const firstRow = page.getByTestId('leaderboard-tbody').locator('tr').first();
      await expect(firstRow).toContainText('Sarah_SDET');
      await expect(firstRow.locator('td').nth(2)).toHaveText('1480');
      await expect(page.getByTestId('leaderboard-tbody')).not.toContainText('Mocked_Response_Player');
    });
  });

  test('TC03 - Return HTTP 404 for Google Fonts and keep Grid Arena playable', async ({ page }) => {
    await page.route(fontsUrl, route => route.fulfill({
      status: 404, contentType: 'text/css', body: '/* Mocked missing font stylesheet */',
    }));
    const fontResponse = page.waitForResponse(response =>
      response.url().startsWith('https://fonts.googleapis.com/'));
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    expect((await fontResponse).status()).toBe(404);

    await test.step('Start and pause the actual game despite the font resource error', async () => {
      await page.getByTestId('overlay-start-btn').click();
      await expect(page.getByTestId('game-state-pill')).toHaveText('PLAYING');
      await expect(page.getByTestId('game-grid').locator('[data-value]')).toHaveCount(16);
      await expect(page.getByTestId('game-grid').locator('[data-value]:not([data-value="0"])')).toHaveCount(2);
      await page.getByTestId('btn-pause-game').click();
      await expect(page.getByTestId('game-state-pill')).toHaveText('PAUSED');
      await expect(page.getByTestId('overlay-paused')).toBeVisible();
    });
    await expectTrainingNavigation(page);
  });

  test('TC04 - Return HTTP 500 for Google Fonts and complete a Power Shop purchase', async ({ page }) => {
    await page.route(fontsUrl, route => route.fulfill({
      status: 500, contentType: 'text/css', body: '/* Mocked stylesheet server error */',
    }));
    const fontResponse = page.waitForResponse(response =>
      response.url().startsWith('https://fonts.googleapis.com/'));
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    expect((await fontResponse).status()).toBe(500);

    await test.step('Buy an undo power-up and verify its real in-memory effects', async () => {
      await page.getByTestId('nav-shop').click();
      await expect(page.getByTestId('user-coins-badge')).toContainText('250');
      await page.getByTestId('add-to-cart-item_undo').click();
      await expect(page.getByTestId('cart-row-item_undo')).toBeVisible();
      await expect(page.getByTestId('cart-total')).toHaveText('40 Coins');
      await page.getByTestId('checkout-btn').click();
      await expect(page.getByTestId('user-coins-badge')).toContainText('210');
      await expect(page.getByTestId('header-cart-count')).toHaveText('0');
      await expect(page.getByTestId('cart-row-item_undo')).toHaveCount(0);
      await expect(page.getByTestId('cart-total')).toHaveText('0 Coins');
      await page.getByTestId('nav-game').click();
      await expect(page.getByTestId('undo-count')).toHaveText('3');
    });
    await expectTrainingNavigation(page);
  });

  for (const status of [404, 500]) {
    const caseId = status === 404 ? 'TC05' : 'TC06';
    test(`${caseId} - Mock document HTTP ${status} and recover QuestLab after removing the route`, async ({ page, baseURL }) => {
      // This is an explicitly mocked HTTP error document, not QuestLab error UI.
      await page.route(baseURL!, route => route.fulfill({
        status,
        contentType: 'text/html',
        body: `<!doctype html><title>Mocked HTTP ${status}</title><h1 data-testid="mock-http-error">Mocked document error ${status}</h1>`,
      }));

      await test.step(`Observe the mocked HTTP ${status} document`, async () => {
        const response = await page.goto('/');
        expect(response?.status()).toBe(status);
        await expect(page.getByTestId('mock-http-error')).toHaveText(`Mocked document error ${status}`);
        await expect(page.getByTestId('nav-game')).toHaveCount(0);
        await expect(page.getByTestId('view-shop')).toHaveCount(0);
        await expect(page.getByTestId('leaderboard-table')).toHaveCount(0);
      });

      await test.step('Reload the real document and verify recovery of all sections', async () => {
        await page.unroute(baseURL!);
        const response = await page.reload();
        expect(response?.status()).toBe(200);
        await expect(page.getByTestId('mock-http-error')).toHaveCount(0);
        await expectTrainingNavigation(page);
        await page.getByTestId('nav-shop').click();
        await expect(page.getByTestId('shop-catalog').getByRole('button')).toHaveCount(4);
      });
    });
  }
});
