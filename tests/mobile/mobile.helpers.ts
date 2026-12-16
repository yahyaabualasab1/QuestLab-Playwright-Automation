import { test, expect, type Locator, type Page, type TestInfo } from '@playwright/test';

export async function capture(page: Page, info: TestInfo, name: string) {
  const path = info.outputPath(`${name}.png`);
  await page.screenshot({ path, fullPage: true });
  await info.attach(name, { path, contentType: 'image/png' });
}

export async function geometry(locator: Locator) {
  return locator.evaluate(element => {
    const r = element.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom };
  });
}

export async function withinWidth(locator: Locator, width: number) {
  await expect(locator).toBeVisible();
  const r = await geometry(locator);
  expect(r.width).toBeGreaterThan(0);
  expect(r.x).toBeGreaterThanOrEqual(-1);
  expect(r.right).toBeLessThanOrEqual(width + 1);
}

export async function freshResponsive(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  expect((await page.goto('/'))?.status()).toBe(200);
  await expect(page.getByTestId('build-badge')).toHaveText('Build 1.0 (Stable)');
  expect(await page.evaluate('SEEDED_BUGS.every(bug => !bug.enabled)')).toBe(true);
}

export async function swipe(page: Page, info: TestInfo, dx: number, dy: number) {
  const grid = page.getByTestId('game-grid');
  // D-Pad taps can leave the board under the sticky header. Center the actual
  // wrapper and verify the native gesture will hit it before sending input.
  await page.locator('#grid-wrapper').evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const r = await geometry(grid);
  const x = r.x + r.width / 2;
  const y = r.y + r.height / 2;
  const native = page.context().browser()!.browserType().name() === 'chromium';
  expect(await page.evaluate(({ x, y }) =>
    !!document.elementFromPoint(x, y)?.closest('#grid-wrapper'), { x, y }),
  'The gesture start point must hit the board or its state overlay').toBe(true);
  await test.step(native ? 'Chromium native browser touch gesture (CDP)' :
    'WebKit synthetic touch-handler gesture (not native swipe coverage)', async () => {
    await page.evaluate(() => {
      const target = document.querySelector('#grid-wrapper')!;
      const records: unknown[] = [];
      (window as unknown as { mobileTouchAudit: unknown[] }).mobileTouchAudit = records;
      for (const type of ['touchstart', 'touchend']) {
        target.addEventListener(type, event => {
          const e = event as TouchEvent;
          records.push({ type, trusted: e.isTrusted,
            x: e.changedTouches[0].screenX, y: e.changedTouches[0].screenY });
        }, { once: true });
      }
    });
    if (native) {
      const session = await page.context().newCDPSession(page);
      try {
        await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        for (let step = 1; step <= 5; step++) {
          await session.send('Input.dispatchTouchEvent', { type: 'touchMove',
            touchPoints: [{ x: x + dx * step / 5, y: y + dy * step / 5 }] });
        }
        await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      } finally { await session.detach(); }
    } else {
      await page.evaluate(({ x, y, dx, dy }) => {
        const target = document.querySelector('#grid-wrapper')!;
        for (const [type, px, py] of [['touchstart', x, y], ['touchend', x + dx, y + dy]] as const) {
          // WebKit in this installation rejects new Touch(). The application
          // consumes changedTouches coordinates, so use explicitly synthetic
          // DOM Events with those fields; this is handler coverage only.
          const touch = { identifier: 1, target, clientX: px, clientY: py,
            pageX: px + window.scrollX, pageY: py + window.scrollY, screenX: px, screenY: py };
          const event = new Event(type, { bubbles: true, cancelable: true });
          Object.defineProperties(event, { changedTouches: { value: [touch] },
            touches: { value: type === 'touchend' ? [] : [touch] } });
          target.dispatchEvent(event);
        }
      }, { x, y, dx, dy });
    }
    const audit = await page.evaluate(() => (window as unknown as { mobileTouchAudit: unknown[] }).mobileTouchAudit);
    expect(audit).toEqual([
      expect.objectContaining({ type: 'touchstart', trusted: native }),
      expect.objectContaining({ type: 'touchend', trusted: native }),
    ]);
    await info.attach(`touch-${dx}-${dy}-${info.attachments.length}`, {
      body: Buffer.from(JSON.stringify({ method: native ? 'CDP native browser input' : 'synthetic DOM events', audit })),
      contentType: 'application/json',
    });
  });
}
