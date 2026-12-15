import { test, expect } from '@playwright/test';

test('TC01 - Intercept QuestLab application request', async ({ page }) => {

  let requestIntercepted = false;

  await page.route('http://127.0.0.1:3000/', async (route) => {

    requestIntercepted = true;

    console.log('Request URL:', route.request().url());
    console.log('Request Method:', route.request().method());

    await route.continue();
  });

  const response = await page.goto('/');

  expect(requestIntercepted).toBeTruthy();
  expect(response?.status()).toBe(200);

  await expect(page).toHaveTitle(/QuestLab/i);

  await expect(page.getByTestId('nav-game')).toBeVisible();
});
test('TC02 - Monitor QuestLab network requests and responses', async ({ page }) => {

  const requests: string[] = [];
  const responses: number[] = [];

  page.on('request', request => {
    requests.push(request.url());

    console.log(
      'Request:', request.method(), request.url()
    );
  });

  page.on('response', response => {
    responses.push(response.status());

    console.log(
      'Response:', response.status(), response.url()
    );
  });

  await page.goto('/');

  expect(requests).toContain('http://127.0.0.1:3000/');
  expect(responses).toContain(200);

  await expect(page).toHaveTitle(/QuestLab/i);

  console.log('Total Requests:', requests.length);
  console.log('Total Responses:', responses.length);
});
test('TC03 - Block external fonts and verify QuestLab remains functional', async ({ page }) => {

  const blockedRequests: string[] = [];
  const failedRequests: string[] = [];

  page.on('requestfailed', request => {
    failedRequests.push(request.url());

    console.log('Failed Request:', request.url());
  });

  await page.route('https://fonts.googleapis.com/**', async route => {

    blockedRequests.push(route.request().url());

    console.log('Blocked Request:', route.request().url());

    await route.abort();
  });

  const response = await page.goto('/');

  expect(response?.status()).toBe(200);

  expect(blockedRequests.length).toBeGreaterThan(0);

  for (const url of blockedRequests) {
    expect(failedRequests).toContain(url);
  }

  await expect(page).toHaveTitle(/QuestLab/i);

  await page.getByTestId('nav-game').click();
  await expect(page.getByTestId('view-game')).toBeVisible();

  await page.getByTestId('nav-shop').click();
  await expect(page.getByTestId('view-shop')).toBeVisible();

  await page.getByTestId('nav-leaderboard').click();
  await expect(page.getByTestId('view-leaderboard')).toBeVisible();

  console.log('Total Blocked Requests:', blockedRequests.length);
});
test('TC04 - Modify QuestLab request headers', async ({ page }) => {

  let headerModified = false;

  await page.route('http://127.0.0.1:3000/', async route => {

    const headers = {
      ...route.request().headers(),
      'x-qa-test': 'questlab-network-test',
    };

    headerModified = true;

    console.log('Modified Header:', headers['x-qa-test']);

    await route.continue({ headers });
  });

  const response = await page.goto('/');

  expect(headerModified).toBeTruthy();

  expect(response?.status()).toBe(200);

  const requestHeaders = await response!.request().allHeaders();

  expect(requestHeaders['x-qa-test']).toBe('questlab-network-test');

  await expect(page).toHaveTitle(/QuestLab/i);

  await expect(page.getByTestId('nav-game')).toBeVisible();

  console.log('Header modification verified successfully');
});