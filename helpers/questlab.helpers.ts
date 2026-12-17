import { expect, test, type Page } from '@playwright/test';

export type Game = {
  grid: number[]; score: number; moves: number; lives: number; undos: number;
  timeLeft: number; multiplier: number; status: string; previousGrid: number[] | null;
};

export async function openStable(page: Page, options: { deterministic?: boolean } = {}) {
  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
  await expect(page.getByTestId('build-badge')).toHaveText('Build 1.0 (Stable)');
  expect(await page.evaluate('SEEDED_BUGS.every(bug => !bug.enabled)')).toBe(true);
  await expect(page.getByTestId('game-grid').locator('[data-value]')).toHaveCount(16);
  // Keyboard-only manual cases need the fresh page, not the unrelated QA drawer
  // interaction. Keep seed-42 setup as the default for every existing caller.
  if (options.deterministic === false) return;
  await page.getByTestId('qa-instructor-btn').click();
  // Keyboard activation avoids pointer geometry on the styled, clipped checkbox.
  const deterministic = page.getByTestId('deterministic-seed-toggle');
  await deterministic.focus();
  await deterministic.press('Space');
  await expect(deterministic).toBeChecked();
  await page.getByTestId('close-qa-drawer-btn').click();
}

export async function start(page: Page) {
  await page.getByTestId('nav-game').click();
  await page.getByTestId('overlay-start-btn').click();
  await expect(page.getByTestId('game-state-pill')).toHaveText('PLAYING');
}

export async function readGame(page: Page): Promise<Game> {
  return page.evaluate('JSON.parse(JSON.stringify(appState.game))');
}

export async function board(page: Page) {
  return page.getByTestId('game-grid').locator('[data-value]').evaluateAll(cells =>
    cells.map(cell => Number(cell.getAttribute('data-value'))));
}

// Controlled prerequisites only: actions under test still use actual UI controls.
// The workbook permits arranged boards for these Grid Arena cases.
export async function arrange(page: Page, patch: Partial<Game>) {
  await test.step('Controlled test-state prerequisite (not a gameplay action)', async () => {
    await page.evaluate(patch => {
      const state = eval('appState');
      Object.assign(state.game, patch);
      eval('renderGameBoard(); updateGameStatsUI();');
    }, patch);
  });
}

export const mergingBoard = [2, 2, 0, 0, ...Array(12).fill(0)];
export const deadlockBoard = [8, 16, 32, 0, 16, 32, 64, 128, 32, 64, 128, 256, 64, 128, 256, 512];

export async function freezeClock(page: Page) {
  // Virtual time runs the original application's timer callbacks, not replacements.
  await page.clock.install({ time: new Date('2026-12-15T00:00:00Z') });
  // A fixed future pause target avoids a race with the clock advancing between calls.
  await page.clock.pauseAt(new Date('2026-12-15T00:10:00Z'));
}

export async function lives(page: Page, value: number) {
  await expect(page.getByTestId('stat-lives')).toHaveText('❤️'.repeat(value) + '🖤'.repeat(3 - value));
}

export async function initialStats(page: Page) {
  await expect(page.getByTestId('stat-score')).toHaveText('0');
  await expect(page.getByTestId('stat-moves')).toHaveText('0');
  await expect(page.getByTestId('stat-timer')).toHaveText('120s');
  await lives(page, 3);
  await expect(page.getByTestId('undo-count')).toHaveText('1');
  await expect(page.getByTestId('stat-boost')).toHaveText('1x');
}

export const products = [
  { id: 'item_life', name: 'Extra Life Heart', price: 60, icon: '❤️', description: 'Restores +1 Life immediately (up to Max 3).' },
  { id: 'item_undo', name: 'Time-Rewind Undo (x2)', price: 40, icon: '↩️', description: 'Grants +2 Undo Move charges for grid recovery.' },
  { id: 'item_boost', name: '2x Score Multiplier', price: 90, icon: '⚡', description: 'Doubles all tile merge points for the current game.' },
  { id: 'item_time', name: 'Chrono +30s Extension', price: 50, icon: '⏳', description: 'Adds +30 seconds to the active countdown timer.' },
];

export async function shop(page: Page) {
  await page.getByTestId('nav-shop').click();
  await expect(page.getByTestId('view-shop')).toBeVisible();
}

export async function add(page: Page, id: string, quantity = 1) {
  for (let i = 0; i < quantity; i++) await page.getByTestId(`add-to-cart-${id}`).click();
}

export async function coupon(page: Page, code: string) {
  await page.getByTestId('coupon-input').fill(code);
  await page.getByTestId('apply-coupon-btn').click();
}

export async function totals(page: Page, subtotal: number, discount = 0, total = Math.max(0, subtotal - discount)) {
  await expect(page.getByTestId('cart-subtotal')).toHaveText(`${subtotal} Coins`);
  await expect(page.getByTestId('cart-discount')).toHaveText(`-${discount} Coins`);
  await expect(page.getByTestId('cart-total')).toHaveText(`${total} Coins`);
}

export async function coins(page: Page, amount: number) {
  await expect(page.getByTestId('user-coins-badge')).toHaveText(new RegExp(`^\\s*🪙\\s*${amount}\\s*$`));
}

export async function toast(page: Page, message: string | RegExp) {
  await expect(page.getByTestId('toast-container').getByText(message, { exact: typeof message === 'string' }).last()).toBeVisible();
}

export async function events(page: Page, name: string): Promise<Record<string, unknown>[]> {
  return page.evaluate(name => (window as unknown as { dataLayer: Record<string, unknown>[] })
    .dataLayer.filter(event => event.event === name), name);
}
