import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { openStable, start, board } from '../../helpers/questlab.helpers';

test('Diagnostics - full-page and element screenshots capture Grid Arena menu and active checkpoints',
  { tag: '@diagnostics' }, async ({ page }, testInfo) => {
    await openStable(page);

    await test.step('Capture the initial menu as a full-page PNG attachment', async () => {
      await expect(page.getByTestId('game-state-pill')).toHaveText('MENU');
      const path = testInfo.outputPath('grid-menu-full-page.png');
      await page.screenshot({ path, fullPage: true });
      await testInfo.attach('Grid Arena initial menu - full page', { path, contentType: 'image/png' });
    });

    await test.step('Capture the active board as full-page and element PNG attachments', async () => {
      await start(page);
      expect((await board(page)).filter(Boolean)).toHaveLength(2);
      const fullPage = testInfo.outputPath('grid-active-full-page.png');
      const element = testInfo.outputPath('grid-active-element.png');
      await page.screenshot({ path: fullPage, fullPage: true });
      await page.getByTestId('game-grid').screenshot({ path: element });
      await testInfo.attach('Grid Arena active game - full page', { path: fullPage, contentType: 'image/png' });
      await testInfo.attach('Grid Arena active board - element', { path: element, contentType: 'image/png' });
    });

    await test.step('Verify all screenshot files have a PNG signature and positive dimensions', async () => {
      for (const filename of ['grid-menu-full-page.png', 'grid-active-full-page.png', 'grid-active-element.png']) {
        const png = await readFile(testInfo.outputPath(filename));
        expect(png.subarray(0, 8).toString('hex'), filename).toBe('89504e470d0a1a0a');
        expect(png.subarray(12, 16).toString(), filename).toBe('IHDR');
        expect(png.readUInt32BE(16), `${filename} width`).toBeGreaterThan(0);
        expect(png.readUInt32BE(20), `${filename} height`).toBeGreaterThan(0);
      }
    });
  });
