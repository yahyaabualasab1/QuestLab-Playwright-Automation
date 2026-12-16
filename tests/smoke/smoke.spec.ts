import { test, expect } from '@playwright/test';

test('local QuestLab loads and all three training sections are accessible', async ({ page }) => {
  const response = await page.goto('./');
  expect(response, 'QuestLab should return an HTTP response').not.toBeNull();
  expect(response!.ok(), 'QuestLab should return a successful status').toBeTruthy();
  await expect(page).toHaveTitle(/QuestLab/i);
  const sections = [
    { name: 'Grid Arena', tab: 'game' },
    { name: 'Power Shop', tab: 'shop' },
    { name: 'Leaderboard', tab: 'leaderboard' },
  ];
  for (const { name, tab } of sections) {
    await test.step(`Open ${name}`, async () => {
      const navigation = page.getByTestId(`nav-${tab}`);
      await expect(navigation).toBeVisible();
      await expect(navigation).toContainText(name);
      await navigation.click();
      await expect(page.getByTestId(`view-${tab}`)).toBeVisible();
      for (const other of sections.filter(section => section.tab !== tab)) {
        await expect(page.getByTestId(`view-${other.tab}`)).toBeHidden();
      }
    });
  }
  await expect(page.getByTestId('leaderboard-table')).toBeVisible();
});
