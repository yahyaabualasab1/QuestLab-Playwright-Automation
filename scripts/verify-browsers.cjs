const { root, storage } = require('./environment.cjs');
const { chromium, firefox, webkit } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const results = [];
  for (const type of [chromium, firefox, webkit]) {
    let browser;
    try {
      browser = await type.launch(type.name() === 'chromium' ? { channel: 'chromium' } : {});
      const page = await browser.newPage();
      await page.setContent('<title>QuestLab browser setup verification</title>');
      assert.equal(await page.title(), 'QuestLab browser setup verification');
      const profiles = fs.readdirSync(storage.TEMP)
        .filter(name => name.startsWith('playwright_') && name.includes('profile'));
      assert.ok(profiles.length > 0, 'Expected a browser profile in the project temporary directory');
      const result = {
        browser: type.name(), status: 'passed', version: browser.version(),
        executable: type.executablePath(), temporaryDirectory: storage.TEMP, profiles,
      };
      results.push(result);
      console.log(JSON.stringify(result));
    } catch (error) {
      results.push({ browser: type.name(), status: 'failed', error: error.message });
      console.error(type.name() + ': ' + error.message);
      process.exitCode = 1;
    } finally {
      await browser?.close();
    }
  }
  fs.mkdirSync(path.join(root, 'test-results'), { recursive: true });
  fs.writeFileSync(path.join(root, 'test-results', 'browser-verification.json'),
    JSON.stringify({ verifiedAt: new Date().toISOString(), results }, null, 2) + '\n');
})().catch(error => { console.error(error); process.exitCode = 1; });
